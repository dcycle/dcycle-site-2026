export class Content {
  constructor(content) {
    this.content = content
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
