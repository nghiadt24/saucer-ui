import { Button } from "@/components/button/button"
import { Footer, Header, home } from "./chrome"
import { Scenery } from "./scenery"

/** The page for a mistyped address. Vercel uses the 404.html file at the root. */
export const NotFound = () => (
  <>
    <Header />
    <main className="px-2 pt-2 sm:px-3 sm:pt-3">
      <Scenery land="dusk" first className="grid min-h-128 place-items-center px-5 py-20 text-center lg:min-h-[calc(100svh-5.5rem)]">
        <div className="flex flex-col items-center gap-5">
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">This page isn't here</h1>
          <p className="max-w-md text-lg text-pretty">The address may have a typo, or the page has moved. Everything else is still in place.</p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <Button tone="solid" onClick={() => { location.href = "/components" }}>See the components</Button>
            <Button onClick={() => { location.href = home }}>Go to the home page</Button>
          </div>
        </div>
      </Scenery>
    </main>
    <Footer />
  </>
)
