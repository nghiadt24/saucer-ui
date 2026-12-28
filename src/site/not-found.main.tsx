import "@/styles/index.css"
import "./site.css"
import { mount } from "./mount"
import { NotFound } from "./not-found"
import { smoothScroll } from "./smooth"

smoothScroll()
mount(<NotFound />)
