# 🚀 TeamUp

TeamUp is an intuitive web platform designed to help individuals form teams for hackathons, competitions, and collaborative projects. It allows users to share their profiles, explore other developers, and connect with suitable teammates seamlessly.

## 🌟 Features

- 🔍 **Explore Developers** – Browse a curated list of developer profiles based on skills and interests.
- 👥 **Post Your Profile** – Add your own profile to the listing to get noticed by potential teammates.
- 🧩 **Smart Team Matchmaking** – Connect with others who have similar goals or complementary skill sets.
- 🎨 **Immersive Background** – A visually engaging animated background enhances the user experience.
- 📱 **Responsive Design** – Optimized for both desktop and mobile viewing.

## 🛠️ Technologies Used

- **React + TypeScript** – For building a scalable and interactive user interface.
- **Vite** – For fast development and efficient bundling.
- **Tailwind CSS** – For responsive and utility-first styling.
- **ShadCN UI** – For accessible and reusable UI components.
- **@react-three/fiber** – For rendering 3D animations using React.
- **Three.js** – For creating dynamic 3D visual backgrounds.
- **Framer Motion** – For smooth animations and transitions.

## 📁 Project Structure

```text
TeamUp/
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   └── package.json
├── IMPLEMENTATION_PLAN.md
└── netlify.toml
```

## 📸 Screenshots

<img src="teamup.jpg" alt="Homepage Screenshot" width="100%" />
<img src="Hackthons.jpg" alt="Hackathons Page Screenshot" width="100%" />
<img src="Connect.jpg" alt="Connect Page Screenshot" width="100%" />

## 🧑‍💻 Getting Started

From the repository root, run the frontend locally.

```sh
cd frontend
npm ci --legacy-peer-deps
npm run dev
```

Open `http://localhost:8080`. On Windows, use `npm.cmd` if PowerShell blocks `npm`.
The backend currently has a package manifest. Follow [the implementation plan](IMPLEMENTATION_PLAN.md) for the API setup.

## 📌 Use Cases

 -  A developer wants to find a designer for a UI-heavy project in a hackathon.
 -  A beginner is looking for a team that can help guide them through their first event. 
 -  A group of users want to assemble a team based on complementary skills and hackathon interests.
   
## 🤝 Contributing
    Contributions are welcome! Please feel free to open issues or submit pull requests.
    
## 📄 License
    Let me know if you’d like a sample `LICENSE` file or a short GitHub project description as well!

   **Built during a hackathon to solve a real-world challenge of team formation. ✨**
