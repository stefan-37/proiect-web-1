FROM golang:1.27-alpine AS builder

WORKDIR /src

COPY go.mod go.sum ./

RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux go build -o /app ./cmd

FROM scratch

COPY --from=builder /app /app

ENTRYPOINT [ "/app" ]
