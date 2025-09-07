## StudySprint – Back-to-School Success Package

StudySprint is a web app designed to help students, especially those with ADHD, build confidence, stay organized, and succeed in school.
It provides simple, interactive tools to support self-advocacy, goal-setting, finding strengths, and building a support network.

## 🚀 Features
1. Self-Advocacy
    - Choose from ready-to-use templates to communicate with teachers.

    - Fill in blanks for strengths, challenges, and learning needs.

    - Export personalized letters as PDFs to share with teachers or counselors.

2. Support Network

    - Build a personal map of your support team (teachers, parents, friends).

    - Save names, roles, phone numbers, emails, and notes.

    - Export your network as PDF to keep offline.

3. Goal-Setting Wizard

    - Step-by-step guide to set clear, achievable goals.

    - Break big goals into monthly, weekly, and daily actions.

    - Export your final plan for accountability.

4. Find My Strengths

    - Explore a library of common strengths (creative, organized, empathetic, etc.).

    - Select strengths that sound like you.

    - View and export your personalized “Super Power” profile.

## 🛠️ Tech Stack

   - Framework: Next.js (React, App Router)

   - Styling: Tailwind CSS + shadcn/ui components

   - Icons: Lucide Icons
   - PDF Generation: jsPDF
    
   - Deployment: Vercel

## 📂 Repository Structure
    frontend/
    ├── public/         # Static assets (SVGs, images)
    ├── src/
    │   ├── app/        # Next.js app routes
    │   ├── components/ # Reusable UI + feature components
    │   └── styles/     # Global styles
    └── package.json    # Dependencies & scripts

## ▶️ Getting Started Prerequisites

Node.js (v18+)

npm or yarn

Install & Run
## Clone the repo
    git clone https://github.com/your-username/studysprint.git
    cd studysprint

## Install dependencies
npm install

## Run development server
    npm run dev

## Deployment

This project is set up for deployment on Vercel. Push changes to your main branch and Vercel will auto-deploy.

## 👥 Team Workflow

- Iteration-based development (3 iterations).

- Each feature is stored in its own tool component.

- Git branches: each teammate works on their feature branch before merging to main.
