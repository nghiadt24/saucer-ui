import "@/styles/index.css"
import { mount } from "./mount"
import { ProjectsDemo } from "./projects"
import { smoothScroll } from "./smooth"

smoothScroll()
mount(<ProjectsDemo />)
