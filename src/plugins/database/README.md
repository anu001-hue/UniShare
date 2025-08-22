# Database Plugins

This directory contains database integration plugins for various database providers. Each subfolder represents a different database technology with its own implementation and configuration.

## Available Database Providers

### SQL Databases
- **PostgreSQL** - Advanced open-source relational database
- **MySQL** - Popular open-source relational database
- **MariaDB** - MySQL-compatible database server
- **SQLite** - Lightweight file-based database
- **Oracle** - Enterprise relational database

### NoSQL Databases
- **MongoDB** - Document-oriented database
- **Cassandra** - Wide-column store database
- **CouchDB** - Document-oriented database
- **DynamoDB** - Amazon's managed NoSQL database
- **Firestore** - Google's document database

### Cloud Databases
- **Supabase** - Open-source Firebase alternative
- **Appwrite** - Backend-as-a-Service platform
- **Neon** - Serverless PostgreSQL platform

### Specialized Databases
- **Redis** - In-memory data structure store
- **Elasticsearch** - Search and analytics engine
- **InfluxDB** - Time-series database

## Usage

Each database provider includes:
- Connection configuration
- Query execution methods
- Schema management tools
- Migration utilities
- Type-safe interfaces

## Configuration

Users need to provide their own connection strings and API keys for each database service they want to use.
