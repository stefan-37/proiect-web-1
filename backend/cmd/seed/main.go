// Command seed fills the database with generated schools, programs and students.
//
//	go run ./cmd/seed          # seed an empty database
//	go run ./cmd/seed -reset   # delete existing data first
//
// The data is random but repeatable: the same -seed gives the same rows.
// DATABASE_URL overrides the default local connection string.
package main

import (
	"backend/internal/db"
	"context"
	"errors"
	"flag"
	"fmt"
	"log"
	"math"
	"math/rand/v2"
	"os"

	"github.com/jackc/pgx/v5"
)

const defaultDBURL = "postgres://postgres:postgres@localhost:5432/postgres?sslmode=disable"

var years = []int{2022, 2023, 2024, 2025, 2026}

type city struct {
	name   string
	offset float64 // big cities are a bit more competitive
}

var cities = []city{
	{"București", 0.25},
	{"Cluj-Napoca", 0.20},
	{"Iași", 0.10},
	{"Timișoara", 0.10},
	{"Brașov", 0},
	{"Sibiu", 0},
}

type profile struct{ name, description string }

var profiles = []profile{
	{"Real", "Matematică, informatică și științe. Pentru cine iubește problemele și experimentele."},
	{"Uman", "Limba română, limbi străine, istorie și științe sociale."},
	{"Tehnologic", "Înveți o meserie: economie, tehnică, turism, construcții. Faci practică încă din clasa a IX-a."},
	{"Vocațional", "Arte, muzică, sport, teologie sau pedagogie. Dai și o probă de aptitudini."},
}

type program struct {
	name     string
	profile  string
	offset   float64 // how much harder than the school's base mean
	aptitude bool    // needs an extra test (students.additional_test)
}

var (
	mateInfoIntensiv = program{"Matematică-informatică, intensiv informatică", "Real", 0.30, false}
	mateInfo         = program{"Matematică-informatică", "Real", 0.15, false}
	stiinte          = program{"Științe ale naturii", "Real", 0, false}
	filologie        = program{"Filologie", "Uman", -0.05, false}
	bilingv          = program{"Filologie, bilingv engleză", "Uman", 0.15, true}
	sociale          = program{"Științe sociale", "Uman", -0.15, false}
	economic         = program{"Tehnician în activități economice", "Tehnologic", 0.10, false}
	comert           = program{"Tehnician în activități de comerț", "Tehnologic", -0.10, false}
	turism           = program{"Tehnician în turism", "Tehnologic", 0, false}
	informatica      = program{"Tehnician operator tehnică de calcul", "Tehnologic", 0.10, false}
	mecatronist      = program{"Tehnician mecatronist", "Tehnologic", 0.05, false}
	automatizari     = program{"Tehnician în automatizări", "Tehnologic", 0, false}
	constructii      = program{"Tehnician în construcții și lucrări publice", "Tehnologic", -0.15, false}
	alimentar        = program{"Tehnician în industria alimentară", "Tehnologic", -0.20, false}
	arte             = program{"Arte plastice", "Vocațional", 0, true}
	muzica           = program{"Muzică", "Vocațional", -0.10, true}
	sport            = program{"Sportiv", "Vocațional", 0, true}
	teologie         = program{"Teologie ortodoxă", "Vocațional", 0, true}
	pedagogic        = program{"Învățător-educatoare", "Vocațional", 0.10, true}
)

type schoolType struct {
	prefix             string
	minBase, maxBase   float64 // latest-year entry mean, before offsets
	required, optional []program
	minExtra, maxExtra int // how many optional programs to add
}

var (
	colegiuNational = schoolType{"Colegiul Național", 8.8, 9.4,
		[]program{mateInfoIntensiv, mateInfo, filologie}, []program{stiinte, bilingv, sociale}, 1, 2}
	liceuTeoretic = schoolType{"Liceul Teoretic", 7.9, 8.9,
		[]program{mateInfo, filologie}, []program{stiinte, sociale, bilingv}, 1, 2}
	colegiuTehnic = schoolType{"Colegiul Tehnic", 6.6, 7.6,
		[]program{informatica, automatizari}, []program{mecatronist, constructii, mateInfo}, 1, 2}
	liceuTehnologic = schoolType{"Liceul Tehnologic", 5.6, 7.0,
		[]program{mecatronist}, []program{automatizari, constructii, alimentar, comert}, 2, 3}
	colegiuEconomic = schoolType{"Colegiul Economic", 7.0, 8.1,
		[]program{economic, comert, turism}, nil, 0, 0}
	liceuArte = schoolType{"Liceul de Arte", 7.0, 8.2,
		[]program{arte, muzica}, nil, 0, 0}
	liceuSportiv = schoolType{"Liceul cu Program Sportiv", 6.2, 7.4,
		[]program{sport}, []program{stiinte, sociale}, 1, 1}
	liceuPedagogic = schoolType{"Liceul Pedagogic", 7.6, 8.6,
		[]program{pedagogic, filologie}, []program{sociale, mateInfo}, 1, 1}
	seminarTeologic = schoolType{"Seminarul Teologic Ortodox", 6.8, 8.0,
		[]program{teologie}, []program{filologie, sociale}, 1, 1}
)

// cityLayout returns the ten school types of a city; the last two alternate between cities.
func cityLayout(i int) []schoolType {
	layout := []schoolType{
		colegiuNational, colegiuNational,
		liceuTeoretic, liceuTeoretic, liceuTeoretic,
		colegiuTehnic, liceuTehnologic, colegiuEconomic,
	}
	if i%2 == 0 {
		return append(layout, liceuArte, liceuPedagogic)
	}
	return append(layout, liceuSportiv, seminarTeologic)
}

var patrons = []string{
	"Mihai Eminescu", "Ion Creangă", "Gheorghe Lazăr", "Andrei Șaguna", "Octavian Goga",
	"Lucian Blaga", "George Coșbuc", "Mihail Sadoveanu", "Grigore Moisil", "Spiru Haret",
	"Nicolae Bălcescu", "Mihai Viteazul", "Avram Iancu", "Constantin Brâncoveanu", "Gheorghe Șincai",
	"Emil Racoviță", "Henri Coandă", "Traian Vuia", "Aurel Vlaicu", "Tudor Vianu",
	"Ion Luca Caragiale", "Vasile Alecsandri", "Liviu Rebreanu", "George Enescu", "Constantin Brâncuși",
	"Nicolae Iorga", "Dimitrie Cantemir", "Titu Maiorescu", "Ana Aslan", "Grigore Antipa",
}

var firstNames = []string{
	"Andrei", "Alexandru", "Mihai", "Ștefan", "David", "Matei", "Ioan", "Radu", "Vlad",
	"Tudor", "Luca", "Cristian", "Gabriel", "Darius", "Rareș", "Sebastian", "Bogdan", "Antonio",
	"Maria", "Ioana", "Elena", "Andreea", "Ana", "Sofia", "Daria", "Alexandra", "Irina",
	"Bianca", "Teodora", "Ilinca", "Medeea", "Carla", "Raluca", "Diana", "Alesia", "Miruna",
}

var surnames = []string{
	"Popescu", "Ionescu", "Popa", "Pop", "Radu", "Dumitru", "Stan", "Stoica", "Gheorghe",
	"Matei", "Ciobanu", "Rusu", "Munteanu", "Constantin", "Mihai", "Marin", "Moldovan", "Lazăr",
	"Florea", "Dinu", "Ilie", "Tudor", "Barbu", "Nistor", "Toma", "Sârbu", "Cristea",
	"Oprea", "Dobre", "Ene", "Neagu", "Rotaru", "Mocanu", "Diaconu", "Avram", "Suciu",
}

var errHasData = errors.New("database already has data; run with -reset to replace it")

type stats struct{ specializations, schools, programs, students int }

func main() {
	reset := flag.Bool("reset", false, "delete existing students, programs, schools and specializations first")
	seed := flag.Uint64("seed", 42, "random seed (the same seed gives the same data)")
	flag.Parse()

	url := os.Getenv("DATABASE_URL")
	if url == "" {
		url = defaultDBURL
	}

	if err := db.Migrate(url); err != nil {
		log.Fatalf("migrate: %v", err)
	}

	ctx := context.Background()
	conn, err := pgx.Connect(ctx, url)
	if err != nil {
		log.Fatalf("connect: %v", err)
	}
	defer conn.Close(ctx)

	rng := rand.New(rand.NewPCG(*seed, *seed))
	s, err := run(ctx, conn, rng, *reset)
	if errors.Is(err, errHasData) {
		log.Printf("skipping seed: %v", err)
		return
	}
	if err != nil {
		log.Fatalf("seed: %v", err)
	}
	log.Printf("seeded %d specializations, %d schools, %d programs, %d students",
		s.specializations, s.schools, s.programs, s.students)
}

func run(ctx context.Context, conn *pgx.Conn, rng *rand.Rand, reset bool) (stats, error) {
	var s stats
	tx, err := conn.Begin(ctx)
	if err != nil {
		return s, err
	}
	defer tx.Rollback(ctx) // no-op after Commit

	if reset {
		if _, err := tx.Exec(ctx, `TRUNCATE students, programs, schools, specializations RESTART IDENTITY`); err != nil {
			return s, fmt.Errorf("reset: %w", err)
		}
	} else {
		var n int
		err := tx.QueryRow(ctx, `SELECT (SELECT count(*) FROM schools) + (SELECT count(*) FROM specializations)`).Scan(&n)
		if err != nil {
			return s, err
		}
		if n > 0 {
			return s, errHasData
		}
	}

	profileIDs := map[string]int32{}
	for _, p := range profiles {
		var id int32
		err := tx.QueryRow(ctx,
			`INSERT INTO specializations (name, description) VALUES ($1, $2) RETURNING specialization_id`,
			p.name, p.description).Scan(&id)
		if err != nil {
			return s, fmt.Errorf("insert specialization %q: %w", p.name, err)
		}
		profileIDs[p.name] = id
		s.specializations++
	}

	latest := years[len(years)-1]
	var students [][]any
	for ci, c := range cities {
		names := shuffled(rng, patrons)
		for i, t := range cityLayout(ci) {
			var schoolID int32
			err := tx.QueryRow(ctx,
				`INSERT INTO schools (name, city) VALUES ($1, $2) RETURNING school_id`,
				fmt.Sprintf("%s „%s”", t.prefix, names[i]), c.name).Scan(&schoolID)
			if err != nil {
				return s, fmt.Errorf("insert school: %w", err)
			}
			s.schools++

			base := t.minBase + rng.Float64()*(t.maxBase-t.minBase) + c.offset
			for _, p := range pickPrograms(rng, t) {
				var programID int32
				err := tx.QueryRow(ctx,
					`INSERT INTO programs (name, teaching_language, school_id, specialization_id)
					 VALUES ($1, $2, $3, $4) RETURNING program_id`,
					p.name, "română", schoolID, profileIDs[p.profile]).Scan(&programID)
				if err != nil {
					return s, fmt.Errorf("insert program: %w", err)
				}
				s.programs++

				// Entry means drift up slowly over the years, with some noise.
				level := base + p.offset + rng.NormFloat64()*0.1
				for _, year := range years {
					target := clamp(level-0.06*float64(latest-year)+rng.NormFloat64()*0.08, 5, 9.85)
					for range 25 + rng.IntN(6) {
						students = append(students, student(rng, target, year, p.aptitude, programID))
					}
				}
			}
		}
	}

	n, err := tx.CopyFrom(ctx, pgx.Identifier{"students"},
		[]string{"name", "surname", "math_grade", "ro_grade", "avg_5_8", "year", "additional_test", "program_id"},
		pgx.CopyFromRows(students))
	if err != nil {
		return s, fmt.Errorf("insert students: %w", err)
	}
	s.students = int(n)

	if _, err := tx.Exec(ctx, "REFRESH MATERIALIZED VIEW program_mean"); err != nil {
		return s, fmt.Errorf("refresh program_mean: %w", err)
	}

	return s, tx.Commit(ctx)
}

// student generates one student whose mean_grade lands near target.
func student(rng *rand.Rand, target float64, year int, aptitude bool, programID int32) []any {
	mean := clamp(target+rng.NormFloat64()*0.3, 4, 10)
	avg58 := clamp(mean+0.5+rng.NormFloat64()*0.25, 5, 10)
	// mean_grade = (4*math + 4*ro + 2*avg58) / 10, so math + ro = 2.5*mean - 0.5*avg58
	half := (2.5*mean - 0.5*avg58) / 2
	d := rng.NormFloat64() * 0.4
	return []any{
		firstNames[rng.IntN(len(firstNames))],
		surnames[rng.IntN(len(surnames))],
		round2(clamp(half+d, 1, 10)),
		round2(clamp(half-d, 1, 10)),
		round2(avg58),
		int32(year),
		aptitude,
		programID,
	}
}

func pickPrograms(rng *rand.Rand, t schoolType) []program {
	out := append([]program(nil), t.required...)
	extra := shuffled(rng, t.optional)
	k := t.minExtra + rng.IntN(t.maxExtra-t.minExtra+1)
	return append(out, extra[:min(k, len(extra))]...)
}

func shuffled[T any](rng *rand.Rand, xs []T) []T {
	out := append([]T(nil), xs...)
	rng.Shuffle(len(out), func(i, j int) { out[i], out[j] = out[j], out[i] })
	return out
}

func clamp(x, lo, hi float64) float64 { return math.Max(lo, math.Min(hi, x)) }

func round2(x float64) float64 { return math.Round(x*100) / 100 }
