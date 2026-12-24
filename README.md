# Cyber Training Portal

Build a frontend-only demo of "Cryptus Cyber Portal", a private training
platform for a cybersecurity institute in India. No backend, no database,
no login. Use mock data stored in local TypeScript files.

Layout: left sidebar, top bar with a role switcher dropdown (Student,
Trainer, Staff, Admin) and a branch switcher (Kolkata, Delhi). Changing
role changes the sidebar menu and the home dashboard. Show a small
"Demo - sample data" badge in the top bar.

Style: dark theme, deep navy background, one green accent colour, clean
dashboard look, rounded cards, readable on mobile.

Mock data: 2 branches, 4 courses (Ethical Hacking, SOC Analyst, Web
Pentesting, Network Security), 6 batches, 40 students with Indian names,
5 trainers, 25 leads with source (Website, Facebook, Google), fee plans
in rupees with instalments, 10 labs with category, difficulty and points.

For now build only the shell and the four role dashboards with realistic
stat cards and charts. Leave other menu items as placeholder pages.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ca554da3-0568-4310-8a38-182f9244cc99).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
