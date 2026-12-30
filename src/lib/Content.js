export class Content {
  constructor(content) {
    this.content = content
  }

  // Nothing about AI by default, so no badge.
  ai() {
    return undefined;
  }

  // No author by default.
  author() {
    return null;
  }

  // No image by default.
  image() {
    return null;
  }
}
