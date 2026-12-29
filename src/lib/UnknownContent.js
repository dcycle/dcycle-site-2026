import { Content } from './Content.js'

export class UnknownContent extends Content {
  title() {
    return '??';
  }

  date() {
    return '??';
  }

  desc() {
    return '??';
  }

  link() {
    return '#';
  }
}
