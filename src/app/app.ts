import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastHost } from './shared/ui/toast-host';
import { ServerWaitBanner } from './shared/ui/server-wait-banner';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastHost, ServerWaitBanner],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}
