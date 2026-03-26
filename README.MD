# INFS3201 Assignment 4 – Scheduling System Refactor

## Overview

This project refactors the Assignment 3 scheduling system to use a MongoDB document-oriented schema. The assignments collection has been removed and employee ObjectIds are embedded inside the shifts collection. The system also includes user authentication, session management with expiry, and a security access logging middleware.

## Database Changes

* Removed assignments collection
* Removed employeeId field from employees collection
* Removed shiftId field from shifts collection
* Embedded employee ObjectIds inside shifts collection in an employees array

## Authentication

The system includes login/logout functionality using cookies and session validation middleware. Sessions expire after 5 minutes and extend automatically with activity.

## Security Logging

All requests are recorded inside the security_log collection including:

* timestamp
* username (if available)
* accessed URL
* request method

## Test Users

Use the following accounts to test login:

admin / admin123
staff / staff123

## Migration Script

Run the following script once to transform the Assignment 3 database schema:

node transform_db.js

## GitHub Repository

(Insert your GitHub repository link here)
