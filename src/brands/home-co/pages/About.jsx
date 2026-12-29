import AboutClosing from '../components/AboutClosing'
import AboutGallery from '../components/AboutGallery'
import AboutHero from '../components/AboutHero'
import AboutStory from '../components/AboutStory'
import AboutWhy from '../components/AboutWhy'
import MobilePageBar from '../components/MobilePageBar'

// 6.1 About us.
function About() {
  return (
    <>
      <MobilePageBar title="About us" />
      <div className="flex flex-col gap-5 px-4 pt-2 pb-10 lg:gap-0 lg:px-14 lg:pt-4 lg:pb-24">
        <AboutHero />
        <AboutStory />
        <AboutGallery />
        <AboutWhy />
        <AboutClosing />
      </div>
    </>
  )
}

export default About
