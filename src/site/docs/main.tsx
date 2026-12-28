import "@/styles/index.css"
import { mount } from "../mount"
import { smoothScroll } from "../smooth"
import { DocsPage } from "./docs"

smoothScroll()
mount(<DocsPage place={location.pathname.split("/")[2]} />)
