import HomePage from './pages/HomePage.svelte';
import GalleryDetailPage from './pages/GalleryDetailPage.svelte';
import GalleryFormatPage from './pages/GalleryFormatPage.svelte';
import GalleryRangePage from './pages/GalleryRangePage.svelte';
import FormatPage from './pages/FormatPage.svelte';
import DownloadRangePage from './pages/DownloadRangePage.svelte';
import SubtitlePage from './pages/SubtitlePage.svelte';

export const routes = [
  { path: '/', component: HomePage },
  { path: '/gallery/:galleryIndex/', component: GalleryDetailPage },
  { path: '/gallery/:galleryIndex/format/', component: GalleryFormatPage },
  { path: '/gallery/:galleryIndex/range/', component: GalleryRangePage },
  { path: '/item/:itemIndex/format/:formatKind/', component: FormatPage },
  { path: '/item/:itemIndex/range/', component: DownloadRangePage },
  { path: '/item/:itemIndex/subtitle/', component: SubtitlePage },
];
