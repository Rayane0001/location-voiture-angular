# 🚗 Car Rental System - SAE S4.A.01 (Angular)

Welcome to our SAE S4.A.01 project! This web application allows you to rent vehicles online according to your needs. With a clear and intuitive interface, you can book, manage your reservations, and access different features based on your role (Client, Agent, Admin, or Visitor).

## 🌐 Application Overview

![page](images/page.png)

This project is an Angular application that interfaces with a [Laravel RESTful API](https://github.com/Rayane0001/location-voiture-api). It provides a car rental platform with:

- **Online vehicle booking**
- **Reservation management** (clients, agents, administrators)
- **Role-based authentication system**
- **Dedicated interface for agents and administrators**
- **Public pages**: home, contact, legal notices, about
- **Responsive and modern design**
- **Docker deployment with GitLab CI/CD**

## ✅ Self-Assessment

All functionalities requested in the SAE project have been implemented, but there are still some bugs we didn't have time to fix.
The CI/CD couldn't be fully verified since it required using the university registry, which was impossible without the IUT connection.
As a special group doing the SAE remotely from Japan, we had to adapt to produce quality work as quickly as possible
(including all-nighters and complete focus for several weeks...)

| Name                | Angular | CI/CD | Docker | UML | GitLab | README |
|-------------------|---------|-------|--------|-----|--------|--------|
| **Rayane ROUSSEAU** | 95%     | 100%  | 100%   | 90% | 95%    | 100%   |
| **Sacha FAUQUET**  | 5%      | 0%    | 0%     | 10% | 5%     | 0%     |

## 📦 Installation and Usage

### 1. Run the application locally (without Docker)

```bash
ng serve
```

Then go to `http://localhost:4200`.

> ⚠️ The Laravel backend must be running on `http://localhost:8000`.

---

### 2. Test Account Credentials

| Email                  | Password |
|------------------------|----------|
| client@example.com     | password |
| admin@example.com      | password |
| agent@example.com      | password |

---

### 3. Run with Docker

> 🐳 The project uses an **internal University** Docker registry (`dh-iutl.univ-artois.fr`). You must be connected to this registry to retrieve and run the Docker image.

#### Build the Angular image

```bash
docker build -t location-voiture-angular -f Dockerfile .
```

#### Run the Angular container

```bash
docker run -p 4200:80 location-voiture-angular
```

> ⚠️ No `docker-compose.yml` file is provided. The project runs **independently**, without `docker-compose`.

---

### 4. GitLab CI/CD

- Each `push` triggers:
  - **Angular unit tests** (`ng test`)
  - **Production build**
  - **Docker image construction**
  - **Image push** to the IUT Docker registry (`dh-iutl.univ-artois.fr`)

## 🧪 Selenium Tests

A Selenium test script is present in `test_login_selenium.py`.

### Prerequisites

- Firefox + geckodriver
- Python 3 with `selenium`

### Run the test:

```bash
python test_login_selenium.py
```

This test verifies login through the form with the `client@example.com` account.

---

## 🏗️ Architecture Overview

### Frontend Components

**Core Features:**
- **Angular 15+**: Modern TypeScript-based framework
- **Responsive Design**: Mobile-first approach with Bootstrap/Angular Material
- **Role-Based UI**: Dynamic interface based on user permissions
- **API Integration**: RESTful communication with Laravel backend
- **Authentication**: Token-based authentication with route guards
- **State Management**: Services for data sharing between components

**User Interfaces:**
- **Public Portal**: Vehicle browsing, booking, and information pages
- **Client Dashboard**: Personal reservations, profile management
- **Agent Interface**: Reservation management, vehicle status updates
- **Admin Panel**: User management, fleet administration, reporting

### Technical Architecture

**Frontend Structure:**
- **Components**: Modular UI components with Angular architecture
- **Services**: API communication and business logic
- **Guards**: Route protection based on authentication and roles
- **Interceptors**: HTTP request/response handling
- **Models**: TypeScript interfaces for type safety
- **Routing**: Single-page application navigation

**Integration:**
- **Laravel API**: RESTful backend communication
- **Authentication**: JWT token management
- **File Handling**: Document upload/download functionality
- **Error Handling**: Comprehensive error management and user feedback

## 🔧 Technical Details

### Technologies Used
- **Angular 15+**: Frontend framework with TypeScript
- **Angular CLI**: Development tools and build system
- **RxJS**: Reactive programming for async operations
- **Angular Material/Bootstrap**: UI component libraries
- **Docker**: Containerization and deployment
- **GitLab CI/CD**: Automated testing and deployment
- **Selenium**: End-to-end testing automation

### Key Features
- **Responsive Design**: Mobile-friendly interface
- **Real-Time Updates**: Dynamic content updates
- **Form Validation**: Client-side and server-side validation
- **File Management**: Document upload and download
- **Security**: XSS protection and secure authentication
- **Performance**: Lazy loading and optimized builds

### Development Workflow
- **Component-Based Architecture**: Reusable UI components
- **Service Layer**: Centralized business logic
- **Type Safety**: Full TypeScript implementation
- **Testing**: Unit tests with Jasmine/Karma
- **Code Quality**: ESLint and Prettier integration
- **Version Control**: Git workflow with feature branches

## 🚀 Deployment

The application features:
- **Docker Containerization**: Lightweight production builds
- **CI/CD Pipeline**: Automated testing and deployment
- **University Registry**: Integration with institutional infrastructure
- **Environment Configuration**: Multi-environment support
- **Production Optimization**: Minified builds and lazy loading

This project demonstrates modern frontend development with Angular, showcasing professional web application architecture, responsive design, and enterprise-level deployment practices.
