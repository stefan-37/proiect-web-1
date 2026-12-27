FROM golang:1.27-alpine AS builder

WORKDIR /src

COPY go.mod go.sum ./

RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux go build -o /app ./cmd
RUN CGO_ENABLED=0 GOOS=linux go build -o /seed ./cmd/seed

FROM alpine:3

COPY --from=builder /app /app
COPY --from=builder /seed /seed

# Seeds an empty database, does nothing if it already has data, then starts the API.
ENTRYPOINT [ "sh", "-c", "/seed && exec /app" ]
