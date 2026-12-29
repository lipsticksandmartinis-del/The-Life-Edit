const codes = 'USD EUR GBP CAD AUD NZD NGN GHS KES ZAR INR JPY CNY KRW SGD HKD PHP AED SAR KWD CHF SEK NOK DKK PLN CZK TRY BRL MXN JMD TTD EGP MAD PKR IDR THB VND ILS ARS BBD BDT BGN BHD BWP CLP COP CRC DOP ETB FJD GEL GTQ HUF ISK JOD KZT LBP LKR MUR MYR NAD NPR OMR PEN QAR RON RSD RWF TWD TZS TND UAH UGX UYU XAF XCD XOF ZMW'.split(' ')
const name = (c: string) => { try { return new Intl.DisplayNames('en', { type: 'currency' }).of(c) ?? c } catch { return c } }
/** Every currency on offer by name, plus the one already in use. */
export const currencyOptions = (mine: string): [string, string][] => [...new Set([mine, ...codes])].map((c): [string, string] => [c, name(c) === c ? c : `${name(c)} (${c})`]).sort((a, b) => a[1].localeCompare(b[1]))
