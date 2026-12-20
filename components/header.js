import { BaseComponent } from './base-component.js';
import { MainHero } from './main-hero.js';
import { Navigation } from './navigation.js';
import { defineCustomElement } from '../src/utils.js';

export class Header extends BaseComponent {
  constructor() {
    super();
    defineCustomElement('musoci-hero', MainHero);
    defineCustomElement('musoci-navigation', Navigation);
  }

  render() {
    this.shadowRoot.innerHTML = `
      <musoci-hero></musoci-hero>
      <musoci-navigation></musoci-navigation>
    `;
  }
}
