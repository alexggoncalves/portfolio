import AboutMe from "./about-me/AboutMe";
import Hero from "./hero/Hero";
import "./Homepage.scss";
import "./hero/music/MusicView.scss"
import SelectedProjects from "./SelectedProjects";

function HomePage() {
    return (
        <div className="homepage">
            <Hero />
            <SelectedProjects />
            <AboutMe />
        </div>
    );
}

export default HomePage;
