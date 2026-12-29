import { BlogPost } from './BlogPost.js'
import { UnknownContent } from './UnknownContent.js'

export class ContentFactory {
  get(content) {
    if (content?.collection === 'blog') {
      return new BlogPost(content)
    }
    return new UnknownContent(content)
  }
}
