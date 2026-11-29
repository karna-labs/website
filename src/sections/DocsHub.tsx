import { PageButton } from '../components/Buttons'
import { DocCategories } from '../components/DocCategories'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'

/** The documentation hub as it appears on the home page. */
export function DocsHub() {
  return (
    <Section
      id="documentation"
      number="10"
      label="Documentation"
      title="Read how it works before you build it."
      lead="Five groups of topics. A topic is a link when its page is written, and carries a Planned chip when it is not."
    >
      <Reveal>
        <DocCategories headingLevel="h3" />
        <div className="mt-8">
          <PageButton to="/docs/" variant="primary">
            Open the documentation
          </PageButton>
        </div>
      </Reveal>
    </Section>
  )
}
