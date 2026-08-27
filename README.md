# Support Ticket & SLA Tracker

A full-stack support ticket management system with role-based authentication, ticket assignment, status management, comments, and SLA tracking.

## Features

- User registration and login
- JWT authentication
- Role-based authorization
- Reporter and Agent roles
- Create and manage support tickets
- Ticket assignment
- Ticket status management
- Ticket comments
- SLA tracking
- Business-hours SLA calculation
- Weekend and holiday handling
- First-response SLA tracking
- Resolution SLA tracking
- PostgreSQL database
- Prisma ORM
- GraphQL API
- React frontend
- Dockerized PostgreSQL
- Automated SLA tests

## User Roles

### Reporter

Reporters can:

- Login
- Create tickets
- View their tickets
- View ticket details
- Add comments
- View ticket status
- View SLA information

Reporters cannot:

- Assign tickets
- Change ticket status

### Agent

Agents can:

- Login
- View tickets
- View ticket details
- Assign tickets
- Change ticket status
- Add comments
- View SLA information

Agent-only operations are also protected by backend authorization.

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- GraphQL

### Backend

- Node.js
- TypeScript
- GraphQL Yoga
- GraphQL
- JWT
- Argon2

### Database

- PostgreSQL
- Prisma ORM

### Testing

- Vitest

### Development

- Docker
- Docker Compose
- Git
- GitHub

## Architecture

The frontend communicates with the backend through GraphQL.

The backend is responsible for:

- Authentication
- Authorization
- Ticket management
- Ticket assignment
- Status management
- Comments
- SLA calculations
- Database operations

PostgreSQL stores users, tickets, comments, and holidays.

Prisma is used for database access and migrations.

## Authentication

Authentication is implemented using JWT.

After successful login:

1. The backend validates the user's credentials.
2. A JWT is generated containing the authenticated user's information and role.
3. The frontend stores the JWT.
4. The frontend reads the user's role from the JWT.
5. The UI is displayed according to the user's role.
6. The JWT is sent with authenticated GraphQL requests.
7. The backend validates the JWT before protected operations.

Supported roles:

- `REPORTER`
- `AGENT`

## Authorization

Backend authorization protects authenticated and role-specific operations.

Authenticated requests require a valid user.

Agent-only operations require the `AGENT` role.

Examples include:

- Assigning tickets
- Updating ticket status

Frontend role-based UI restrictions improve the user experience, while backend authorization provides the actual access control.

## Database Schema

The application contains four main models.

### User

Stores application users.

Fields:

- `id`
- `name`
- `email`
- `password`
- `role`
- `createdAt`

### Ticket

Stores support tickets.

Fields:

- `id`
- `title`
- `description`
- `priority`
- `status`
- `reporterId`
- `assigneeId`
- `createdAt`
- `firstResponseAt`
- `resolvedAt`
- `updatedAt`

### Comment

Stores comments associated with tickets.

Fields:

- `id`
- `content`
- `ticketId`
- `authorId`
- `createdAt`

### Holiday

Stores holidays used by SLA calculations.

Fields:

- `id`
- `date`
- `name`

## Ticket Priorities

The application supports:

- `LOW`
- `MEDIUM`
- `HIGH`
- `URGENT`

## Ticket Statuses

The application supports:

- `OPEN`
- `IN_PROGRESS`
- `RESOLVED`
- `CLOSED`

Agents are responsible for changing ticket status.

Reporters can view ticket status but cannot modify it.

## SLA Tracking

The SLA system tracks:

- First response SLA
- Resolution SLA
- SLA deadlines
- SLA completion
- SLA breaches

SLA calculations consider:

- Ticket priority
- Business hours
- Weekends
- Holidays
- First response time
- Resolution time

If a ticket is created outside business hours, the SLA calculation starts from the next valid business period.

Saturday, Sunday, and configured holidays are excluded from SLA calculations.

## Business Hours

SLA calculations operate within configured business hours.

The calculation automatically skips non-working periods.

The SLA service has tests covering:

- HIGH priority SLA
- MEDIUM priority SLA
- Starting SLA at business opening time
- Moving SLA calculation to the next business day
- Weekend exclusion
- Holiday exclusion
- First-response completion
- Resolution completion
- Invalid dates

## Environment Variables

Create a `.env` file inside the `backend` directory.

```env
DATABASE_URL=
JWT_SECRET=
PORT=

## Submission

This repository contains the completed Support Ticket SLA Tracker implementation.




