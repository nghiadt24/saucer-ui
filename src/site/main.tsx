import "@/styles/index.css"
import { HomePage } from "./home"
import { mount } from "./mount"
import { tickWithGsap } from "./motion"
import "./site.css"
import { smoothScroll } from "./smooth"

smoothScroll(tickWithGsap)
mount(<HomePage />)
