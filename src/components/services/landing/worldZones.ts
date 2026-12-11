/*
 * Every country, each with its IANA time zone. Countries that span several zones get one entry per
 * main city. Times come from the browser's own time zone database (Intl), so daylight saving and
 * odd offsets (India +5:30, Nepal +5:45, Chatham +12:45) are always right.
 */
const RAW = `Toronto, Canada|America/Toronto
Vancouver, Canada|America/Vancouver
Calgary, Canada|America/Edmonton
Winnipeg, Canada|America/Winnipeg
Halifax, Canada|America/Halifax
St. John's, Canada|America/St_Johns
New York, United States|America/New_York
Chicago, United States|America/Chicago
Denver, United States|America/Denver
Phoenix, United States|America/Phoenix
Los Angeles, United States|America/Los_Angeles
Anchorage, United States|America/Anchorage
Honolulu, United States|Pacific/Honolulu
Mexico City, Mexico|America/Mexico_City
Cancún, Mexico|America/Cancun
Tijuana, Mexico|America/Tijuana
São Paulo, Brazil|America/Sao_Paulo
Manaus, Brazil|America/Manaus
Rio Branco, Brazil|America/Rio_Branco
Moscow, Russia|Europe/Moscow
Yekaterinburg, Russia|Asia/Yekaterinburg
Novosibirsk, Russia|Asia/Novosibirsk
Vladivostok, Russia|Asia/Vladivostok
Kaliningrad, Russia|Europe/Kaliningrad
Sydney, Australia|Australia/Sydney
Melbourne, Australia|Australia/Melbourne
Brisbane, Australia|Australia/Brisbane
Adelaide, Australia|Australia/Adelaide
Perth, Australia|Australia/Perth
Darwin, Australia|Australia/Darwin
Jakarta, Indonesia|Asia/Jakarta
Makassar, Indonesia|Asia/Makassar
Jayapura, Indonesia|Asia/Jayapura
Almaty, Kazakhstan|Asia/Almaty
Aqtobe, Kazakhstan|Asia/Aqtobe
Kinshasa, DR Congo|Africa/Kinshasa
Lubumbashi, DR Congo|Africa/Lubumbashi
Auckland, New Zealand|Pacific/Auckland
Chatham Islands, New Zealand|Pacific/Chatham
Santiago, Chile|America/Santiago
Easter Island, Chile|Pacific/Easter
Madrid, Spain|Europe/Madrid
Canary Islands, Spain|Atlantic/Canary
Lisbon, Portugal|Europe/Lisbon
Azores, Portugal|Atlantic/Azores
Ulaanbaatar, Mongolia|Asia/Ulaanbaatar
Kabul, Afghanistan|Asia/Kabul
Tirana, Albania|Europe/Tirane
Algiers, Algeria|Africa/Algiers
Andorra la Vella, Andorra|Europe/Andorra
Luanda, Angola|Africa/Luanda
St. John's, Antigua and Barbuda|America/Antigua
Buenos Aires, Argentina|America/Argentina/Buenos_Aires
Yerevan, Armenia|Asia/Yerevan
Vienna, Austria|Europe/Vienna
Baku, Azerbaijan|Asia/Baku
Nassau, Bahamas|America/Nassau
Manama, Bahrain|Asia/Bahrain
Dhaka, Bangladesh|Asia/Dhaka
Bridgetown, Barbados|America/Barbados
Minsk, Belarus|Europe/Minsk
Brussels, Belgium|Europe/Brussels
Belize City, Belize|America/Belize
Porto-Novo, Benin|Africa/Porto-Novo
Thimphu, Bhutan|Asia/Thimphu
La Paz, Bolivia|America/La_Paz
Sarajevo, Bosnia and Herzegovina|Europe/Sarajevo
Gaborone, Botswana|Africa/Gaborone
Bandar Seri Begawan, Brunei|Asia/Brunei
Sofia, Bulgaria|Europe/Sofia
Ouagadougou, Burkina Faso|Africa/Ouagadougou
Gitega, Burundi|Africa/Bujumbura
Praia, Cabo Verde|Atlantic/Cape_Verde
Phnom Penh, Cambodia|Asia/Phnom_Penh
Yaoundé, Cameroon|Africa/Douala
Bangui, Central African Republic|Africa/Bangui
N'Djamena, Chad|Africa/Ndjamena
Beijing, China|Asia/Shanghai
Bogotá, Colombia|America/Bogota
Moroni, Comoros|Indian/Comoro
Brazzaville, Congo|Africa/Brazzaville
San José, Costa Rica|America/Costa_Rica
Abidjan, Côte d'Ivoire|Africa/Abidjan
Zagreb, Croatia|Europe/Zagreb
Havana, Cuba|America/Havana
Nicosia, Cyprus|Asia/Nicosia
Prague, Czechia|Europe/Prague
Copenhagen, Denmark|Europe/Copenhagen
Djibouti, Djibouti|Africa/Djibouti
Roseau, Dominica|America/Dominica
Santo Domingo, Dominican Republic|America/Santo_Domingo
Quito, Ecuador|America/Guayaquil
Galápagos, Ecuador|Pacific/Galapagos
Cairo, Egypt|Africa/Cairo
San Salvador, El Salvador|America/El_Salvador
Malabo, Equatorial Guinea|Africa/Malabo
Asmara, Eritrea|Africa/Asmara
Tallinn, Estonia|Europe/Tallinn
Mbabane, Eswatini|Africa/Mbabane
Addis Ababa, Ethiopia|Africa/Addis_Ababa
Suva, Fiji|Pacific/Fiji
Helsinki, Finland|Europe/Helsinki
Paris, France|Europe/Paris
Libreville, Gabon|Africa/Libreville
Banjul, Gambia|Africa/Banjul
Tbilisi, Georgia|Asia/Tbilisi
Berlin, Germany|Europe/Berlin
Accra, Ghana|Africa/Accra
Athens, Greece|Europe/Athens
St. George's, Grenada|America/Grenada
Guatemala City, Guatemala|America/Guatemala
Conakry, Guinea|Africa/Conakry
Bissau, Guinea-Bissau|Africa/Bissau
Georgetown, Guyana|America/Guyana
Port-au-Prince, Haiti|America/Port-au-Prince
Tegucigalpa, Honduras|America/Tegucigalpa
Hong Kong|Asia/Hong_Kong
Budapest, Hungary|Europe/Budapest
Reykjavík, Iceland|Atlantic/Reykjavik
New Delhi, India|Asia/Kolkata
Tehran, Iran|Asia/Tehran
Baghdad, Iraq|Asia/Baghdad
Dublin, Ireland|Europe/Dublin
Jerusalem, Israel|Asia/Jerusalem
Rome, Italy|Europe/Rome
Kingston, Jamaica|America/Jamaica
Tokyo, Japan|Asia/Tokyo
Amman, Jordan|Asia/Amman
Nairobi, Kenya|Africa/Nairobi
Tarawa, Kiribati|Pacific/Tarawa
Kiritimati, Kiribati|Pacific/Kiritimati
Pristina, Kosovo|Europe/Belgrade
Kuwait City, Kuwait|Asia/Kuwait
Bishkek, Kyrgyzstan|Asia/Bishkek
Vientiane, Laos|Asia/Vientiane
Riga, Latvia|Europe/Riga
Beirut, Lebanon|Asia/Beirut
Maseru, Lesotho|Africa/Maseru
Monrovia, Liberia|Africa/Monrovia
Tripoli, Libya|Africa/Tripoli
Vaduz, Liechtenstein|Europe/Vaduz
Vilnius, Lithuania|Europe/Vilnius
Luxembourg|Europe/Luxembourg
Macau|Asia/Macau
Antananarivo, Madagascar|Indian/Antananarivo
Lilongwe, Malawi|Africa/Blantyre
Kuala Lumpur, Malaysia|Asia/Kuala_Lumpur
Malé, Maldives|Indian/Maldives
Bamako, Mali|Africa/Bamako
Valletta, Malta|Europe/Malta
Majuro, Marshall Islands|Pacific/Majuro
Nouakchott, Mauritania|Africa/Nouakchott
Port Louis, Mauritius|Indian/Mauritius
Palikir, Micronesia|Pacific/Pohnpei
Chișinău, Moldova|Europe/Chisinau
Monaco|Europe/Monaco
Podgorica, Montenegro|Europe/Podgorica
Rabat, Morocco|Africa/Casablanca
Maputo, Mozambique|Africa/Maputo
Yangon, Myanmar|Asia/Yangon
Windhoek, Namibia|Africa/Windhoek
Yaren, Nauru|Pacific/Nauru
Kathmandu, Nepal|Asia/Kathmandu
Amsterdam, Netherlands|Europe/Amsterdam
Managua, Nicaragua|America/Managua
Niamey, Niger|Africa/Niamey
Lagos, Nigeria|Africa/Lagos
Pyongyang, North Korea|Asia/Pyongyang
Skopje, North Macedonia|Europe/Skopje
Oslo, Norway|Europe/Oslo
Muscat, Oman|Asia/Muscat
Karachi, Pakistan|Asia/Karachi
Ngerulmud, Palau|Pacific/Palau
Ramallah, Palestine|Asia/Hebron
Panama City, Panama|America/Panama
Port Moresby, Papua New Guinea|Pacific/Port_Moresby
Asunción, Paraguay|America/Asuncion
Lima, Peru|America/Lima
Manila, Philippines|Asia/Manila
Warsaw, Poland|Europe/Warsaw
San Juan, Puerto Rico|America/Puerto_Rico
Doha, Qatar|Asia/Qatar
Bucharest, Romania|Europe/Bucharest
Kigali, Rwanda|Africa/Kigali
Basseterre, Saint Kitts and Nevis|America/St_Kitts
Castries, Saint Lucia|America/St_Lucia
Kingstown, Saint Vincent and the Grenadines|America/St_Vincent
Apia, Samoa|Pacific/Apia
San Marino|Europe/San_Marino
São Tomé, São Tomé and Príncipe|Africa/Sao_Tome
Riyadh, Saudi Arabia|Asia/Riyadh
Dakar, Senegal|Africa/Dakar
Belgrade, Serbia|Europe/Belgrade
Victoria, Seychelles|Indian/Mahe
Freetown, Sierra Leone|Africa/Freetown
Singapore|Asia/Singapore
Bratislava, Slovakia|Europe/Bratislava
Ljubljana, Slovenia|Europe/Ljubljana
Honiara, Solomon Islands|Pacific/Guadalcanal
Mogadishu, Somalia|Africa/Mogadishu
Johannesburg, South Africa|Africa/Johannesburg
Seoul, South Korea|Asia/Seoul
Juba, South Sudan|Africa/Juba
Colombo, Sri Lanka|Asia/Colombo
Khartoum, Sudan|Africa/Khartoum
Paramaribo, Suriname|America/Paramaribo
Stockholm, Sweden|Europe/Stockholm
Zurich, Switzerland|Europe/Zurich
Damascus, Syria|Asia/Damascus
Taipei, Taiwan|Asia/Taipei
Dushanbe, Tajikistan|Asia/Dushanbe
Dar es Salaam, Tanzania|Africa/Dar_es_Salaam
Bangkok, Thailand|Asia/Bangkok
Dili, Timor-Leste|Asia/Dili
Lomé, Togo|Africa/Lome
Nukuʻalofa, Tonga|Pacific/Tongatapu
Port of Spain, Trinidad and Tobago|America/Port_of_Spain
Tunis, Tunisia|Africa/Tunis
Istanbul, Türkiye|Europe/Istanbul
Ashgabat, Turkmenistan|Asia/Ashgabat
Funafuti, Tuvalu|Pacific/Funafuti
Kampala, Uganda|Africa/Kampala
Kyiv, Ukraine|Europe/Kyiv
Dubai, United Arab Emirates|Asia/Dubai
London, United Kingdom|Europe/London
Montevideo, Uruguay|America/Montevideo
Tashkent, Uzbekistan|Asia/Tashkent
Port Vila, Vanuatu|Pacific/Efate
Vatican City|Europe/Vatican
Caracas, Venezuela|America/Caracas
Hanoi, Vietnam|Asia/Ho_Chi_Minh
Sanaa, Yemen|Asia/Aden
Lusaka, Zambia|Africa/Lusaka
Harare, Zimbabwe|Africa/Harare
Nuuk, Greenland|America/Nuuk`;

export interface Zone {
  /** "City, Country" (or just the place, for city-states) */
  label: string;
  /** IANA time zone */
  tz: string;
}

/** the zone's canonical name, so aliases (Asia/Calcutta, Asia/Kolkata) count as one */
const canon = (tz: string) => {
  try {
    return new Intl.DateTimeFormat("en-US", { timeZone: tz }).resolvedOptions().timeZone;
  } catch {
    return tz;
  }
};

/** "America/Argentina/Cordoba" → "Cordoba, Argentina"; "Etc/GMT+5" → "GMT−5 (fixed)" */
const zoneLabel = (tz: string) => {
  if (tz === "UTC" || tz === "Etc/UTC") return "UTC, Coordinated Universal Time";
  const parts = tz.split("/");
  if (parts[0] === "Etc") {
    // the Etc zones flip the sign: Etc/GMT+5 is five hours behind
    const m = parts[1].match(/^GMT([+-])(\d+)$/);
    return m ? `UTC${m[1] === "+" ? "−" : "+"}${m[2]} (fixed offset)` : parts[1];
  }
  const city = parts[parts.length - 1].replace(/_/g, " ");
  const region = (parts.length > 2 ? parts[1] : parts[0]).replace(/_/g, " ");
  return `${city}, ${region}`;
};

const COUNTRY_ZONES: Zone[] = RAW.split("\n").map((l) => {
  const [label, tz] = l.split("|");
  return { label, tz };
});

/** every other time zone the browser knows, so no place is missing */
const otherZones = (): Zone[] => {
  const list = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone") ?? [];
  const have = new Set(COUNTRY_ZONES.map((z) => canon(z.tz)));
  const labels = new Set(COUNTRY_ZONES.map((z) => z.label));
  const out: Zone[] = [];
  for (const tz of list) {
    const c = canon(tz);
    if (have.has(c)) continue;
    have.add(c);
    const label = zoneLabel(tz);
    if (labels.has(label)) continue;
    labels.add(label);
    out.push({ label, tz });
  }
  return out.sort((a, b) => a.label.localeCompare(b.label));
};

export const HOME_TZ = "America/Toronto";
/** the clock's starting place, and the first entry in the list */
export const HOME_ZONE: Zone = COUNTRY_ZONES[0];

let cache: Zone[] | null = null;
/**
 * Toronto first, then every country A to Z, then every remaining time zone A to Z. Built the first
 * time it's asked for (when the place picker opens), not on page load: checking ~650 zones against
 * the browser's time zone data takes a noticeable moment on a phone.
 */
export const getZones = (): Zone[] => {
  if (cache) return cache;
  const country = (z: Zone) => z.label.split(", ").pop() ?? z.label;
  const rest = COUNTRY_ZONES.slice(1).sort((a, b) => country(a).localeCompare(country(b)) || a.label.localeCompare(b.label));
  cache = [HOME_ZONE, ...rest, ...otherZones()];
  return cache;
};

