import "@/styles/index.css"
import "../site.css"
import { mount } from "../mount"
import { smoothScroll } from "../smooth"
import { TryPage } from "./try"

smoothScroll()
mount(<TryPage />)
