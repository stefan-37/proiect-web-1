package main

import (
	"backend/internal/db"
	"context"
	"log"
	"net/http"
	"os/signal"
	"syscall"
	"time"
)

const dbUrl =  "postgres://postgres:postgres@localhost:5432/postgres?sslmode=disable"

func main() {

	ctx, stop := signal.NotifyContext(
		context.Background(),
		syscall.SIGINT,
		syscall.SIGTERM,
	)
	defer stop()

	mux := http.NewServeMux()
	
	if err := db.Migrate(dbUrl); err != nil{
		log.Fatalf("Failed to run migrations: %v", err)
	}
	pool, _, err := db.Connect(ctx, dbUrl)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer pool. Close()
	
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("Healthy"))
	})

	server := &http.Server{
		Addr:              ":8080",
		Handler:           mux,
		ReadHeaderTimeout: 10 * time.Second,
	}

	go func() {
		log.Println("Starting server on port 8080")
		if err := server.ListenAndServe(); err != nil {
			log.Println("Failed to start server")
		}
	}()

	<-ctx.Done()
	log.Println("Shutting down server...")

	ctxShutDown, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := server.Shutdown(ctxShutDown); err != nil {
		log.Println("Server Shutdown Failed")
	}
}
