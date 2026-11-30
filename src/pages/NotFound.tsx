import { PageButton } from '../components/Buttons'
import { NOT_FOUND_META } from '../data/meta'
import { useHead } from '../head'

export function NotFound() {
  useHead(NOT_FOUND_META, null)
  return (
    <div className="wrap py-16 md:py-24">
      <div className="glass px-6 py-14 md:px-12 md:py-20">
      <p className="label">
        <b>404</b> — Not found
      </p>
      <h1 className="mt-5 max-w-[18ch] text-[2.3rem] md:text-[3.2rem]">There is no page at this address.</h1>
      <p className="lead mt-6 max-w-[52ch]">
        The address may be mistyped, or the page may have moved. The home page and the documentation are below.
      </p>
      <div className="mt-9 flex flex-wrap gap-3">
        <PageButton to="/" variant="primary">
          Home
        </PageButton>
        <PageButton to="/docs/">Documentation</PageButton>
      </div>
      </div>
    </div>
  )
}
