import Hero from "./section-components/Hero"
import Reels from "./section-components/Reels"
import Films from "./section-components/Films"
import Contact from "./section-components/Contact"
import Testimonials from "./section-components/Testimonials"
import Grading from "./section-components/Grading"


export default function App() {
  return <>
    <Hero />
    <Reels />
    <Films />
    {/* <Grading /> */}
    <Testimonials />
    <Contact />
  </>
}
