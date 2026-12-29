import { withBase } from '../site.config.js'
import { postDate, postPath, postTitle } from './blog.js'
import { Content } from './Content.js'
import { firstSentences } from './excerpt.js'
import { filterLanguage, hasLanguage } from './language.js'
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
