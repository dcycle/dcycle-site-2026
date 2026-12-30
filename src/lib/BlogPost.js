import { withBase } from '../site.config.js'
import { postDate, postPath, postTitle } from './blog.js'
import { Content } from './Content.js'
import { firstSentences } from './excerpt.js'
import { getImageById } from './images.js'
import { filterLanguage, hasLanguage } from './language.js'
import { getPersonById } from './people.js'
import { formatDate } from './text.js'
import { t } from './translate.js'

export class BlogPost extends Content {
  title(lang) {
    return postTitle(this.content, lang)
  }

  // The address of the post's page.
  async link(lang) {
    return withBase(await postPath(this.content, lang))
  }

  // For example "updated December 28, 2026", or only the original publication
  // date if the post was never updated.
  date(lang) {
    const { updated } = this.content.data
    return updated ? `${t('updated', lang)} ${formatDate(updated, lang)}` : this.publicationDate(lang)
  }

  publicationDate(lang) {
    return formatDate(postDate(this.content), lang)
  }

  // What the badge says about AI, for the language in which the post is displayed:
  // see AiBadge.astro.
  ai(lang) {
    const { body, data } = this.content
    return data.ai?.[hasLanguage(body, lang) ? lang : data.lang]
  }

  // The person whose id is in the front matter, if any: see people.js.
  async author(lang) {
    const { author } = this.content.data
    return author ? getPersonById(author, lang) : null
  }

  // The image whose id is in the front matter, if any: see images.js.
  async image(lang) {
    const { image } = this.content.data
    return image ? getImageById(image, lang) : null
  }

  // The first sentences, in the original language if there is no translation. If
  // the post was updated, they come after its original publication date.
  async desc(lang) {
    const { body, data } = this.content
    const bodyLang = hasLanguage(body, lang) ? lang : data.lang
    const sentences = await firstSentences(filterLanguage(body, bodyLang), bodyLang)
    const prefix = data.updated ? t('originallyPublished', lang).replace('{date}', this.publicationDate(lang)) : ''
    return prefix + sentences
  }
}
