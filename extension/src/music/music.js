import { mount } from 'svelte';
import Framework7 from 'framework7/lite-bundle';
import Framework7Svelte from 'framework7-svelte';
import 'framework7/css/bundle';
import '../popup/egui-shadow-theme.css';
import '../popup/egui-controls.css';
import { localizeDocument } from '../shared/i18n.js';
import MusicApp from './MusicApp.svelte';

Framework7.use(Framework7Svelte);
localizeDocument();
mount(MusicApp, { target: document.getElementById('app') });
