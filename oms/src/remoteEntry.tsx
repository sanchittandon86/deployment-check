/**
 * Module Federation remote entry for OMS.
 * Exports OmsRoutes (without BrowserRouter) so it integrates cleanly
 * with the host shell's router context.
 */
import './i18n' // Initialize i18n + wire app:language-change listener
export { OmsRoutes as default } from './App'
