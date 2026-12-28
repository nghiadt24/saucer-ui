import "@/styles/index.css"
import { mount } from "../mount"
import "../site.css"
import { smoothScroll } from "../smooth"
import { ThemingPage } from "./theming"

smoothScroll()
mount(<ThemingPage />)
