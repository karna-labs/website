// The KARNA logo family: one tile for each product, from the brand kit in
// the organisation's .github repository (scripts/make-assets.mjs copies
// them). Every product keeps the same K and sun and cuts its own figure
// out of the sun.

import apps from '../assets/brand/family/apps.svg'
import core from '../assets/brand/family/core.svg'
import ide from '../assets/brand/family/ide.svg'
import labs from '../assets/brand/family/labs.svg'
import os from '../assets/brand/family/os.svg'
import tools from '../assets/brand/family/tools.svg'
import website from '../assets/brand/family/website.svg'

export type BrandProduct = 'labs' | 'os' | 'core' | 'apps' | 'website' | 'tools' | 'ide'

/** The address of each product's tile. */
export const BRAND_TILES: Record<BrandProduct, string> = { labs, os, core, apps, website, tools, ide }
