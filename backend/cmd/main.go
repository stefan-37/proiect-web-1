package main

import (
	"backend/internal/db"
	"backend/internal/routes"
	"context"
	"errors"
	"log"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

const defaultDBUrl = "postgres://postgres:postgres@localhost:5432/postgres?sslmode=disable"

func main() {

	ctx, stop := signal.NotifyContext(
		context.Background(),
		syscall.SIGINT,
		syscall.SIGTERM,
	)
	defer stop()

	dbUrl := os.Getenv("DATABASE_URL")
	if dbUrl == "" {
		dbUrl = defaultDBUrl
	}

	mux := http.NewServeMux()

	if err := db.Migrate(dbUrl); err != nil {
		log.Fatalf("Failed to run migrations: %v", err)
	}
	pool, quries, err := db.Connect(ctx, dbUrl)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer pool.Close()

	routes.Register(mux, quries, slog.Default())

	server := &http.Server{
		Addr:              ":8080",
		Handler:           mux,
		ReadHeaderTimeout: 10 * time.Second,
	}

	go func() {
		log.Println("Starting server on port 8080")
		if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Println("Failed to start server")
			stop()
		}
	}()

	<-ctx.Done()
	log.Println("Shutting down server...")

	ctxShutDown, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := server.Shutdown(ctxShutDown); err != nil {
		log.Println("Server Shutdown Failed: %v", err)
	}
}
