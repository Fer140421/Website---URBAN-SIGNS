import { Component } from '@angular/core';
import { About } from "./about/about";
import { Servicios } from "./servicios/servicios";
import { Portfolio } from "./portfolio/portfolio";
import { ScrollRevealDirectiveDirective } from '../../Core/directives/scroll-reveal-directive.directive';

@Component({
  selector: 'app-home',
  imports: [About, Servicios, Portfolio, ScrollRevealDirectiveDirective],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  scrollTo(section: string) {
    const element = document.getElementById(section);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
        inline: 'nearest'
      });
    }
  }
}
