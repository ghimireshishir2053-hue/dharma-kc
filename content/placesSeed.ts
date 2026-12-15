// Places content, checked against published sources in December 2026 (each
// attraction links to one). Photo sources: content/placePhotos.ts.
// Shared by prisma/seed.ts (loaded into the database once DATABASE_URL is
// set) and app/api/places/route.ts (served directly if the database isn't
// reachable yet, so the public site never shows an empty section over what
// is genuine, already-verified content).
export const PLACES_SEED: Record<
  string,
  {
    primaryNe: string; primaryEn: string; primaryDescNe: string; primaryDescEn: string; primaryImg: string;
    attractions: { placeNe: string; placeEn: string; descNe: string; descEn: string; typeNe: string; typeEn: string; infoLink: string; img: string }[];
  }
> = {
  besisahar: {
    primaryNe: "लमजुङ दरबार, गाउँशहर",
    primaryEn: "Lamjung Durbar, Gaunshahar",
    primaryDescNe: "बेसीशहरमाथिको डाँडामा रहेको लमजुङे राजाहरूको पुरानो दरबार। बेसीशहर जिल्लाको सदरमुकाम र अन्नपूर्ण पदमार्गको मुख्य प्रवेशद्वार हो।",
    primaryDescEn: "The old palace of the Lamjung kings, on the ridge above Besisahar. Besisahar is the district headquarters and the usual gateway to the Annapurna Circuit.",
    primaryImg: "/places/lamjung-durbar.jpg",
    attractions: [
      { placeNe: "अन्नपूर्ण पदमार्ग", placeEn: "Annapurna Circuit", descNe: "अन्नपूर्ण हिमशृंखला परिक्रमा गर्ने प्रसिद्ध पदयात्रा यहीँबाट सुरु हुन्छ। अहिले जिप माथिसम्म पुग्ने भएकाले धेरै पदयात्री माथिबाटै हिँड्न थाल्छन्।", descEn: "The classic trek around the Annapurna range sets out from here. Jeeps now run further up the valley, so many trekkers start walking higher up.", typeNe: "पदयात्रा", typeEn: "Trekking", infoLink: "https://en.wikipedia.org/wiki/Annapurna_Circuit", img: "" },
      { placeNe: "गाईखुरे झरना", placeEn: "Gaikhure Waterfall", descNe: "७० मिटरभन्दा अग्लो झरना, जहाँ घुम्न आउनेको संख्या बढ्दो छ।", descEn: "A waterfall of more than 70 metres that has become a popular day trip.", typeNe: "झरना", typeEn: "Waterfall", infoLink: "https://ekantipur.com/gandaki-pradesh/2025/09/07/en/gaikhure-waterfall-is-becoming-a-tourist-destination-00-11.html", img: "" },
    ],
  },
  madhyanepal: {
    primaryNe: "ईशानेश्वर महादेव मन्दिर",
    primaryEn: "Ishaneshwor Mahadev Temple",
    primaryDescNe: "मध्यनेपाल–७, करापुटारमा रहेको प्यागोडा शैलीको शिव मन्दिर, २०७२ सालको भूकम्पपछि पुनर्निर्माण गरिएको। महाशिवरात्रिमा हजारौं भक्तजन आउँछन्।",
    primaryDescEn: "A pagoda-style Shiva temple in Karaputar, Madhya Nepal-7, rebuilt after the 2015 earthquake. Thousands of devotees come on Maha Shivaratri.",
    primaryImg: "/places/ishaneshwor-mahadev.jpg",
    attractions: [
      { placeNe: "महाशिवरात्रि मेला", placeEn: "Maha Shivaratri fair", descNe: "सन्तानको कामना गर्ने दम्पतीले यहाँ बत्ती बाल्ने भएकाले यसलाई सन्तानेश्वर महादेव पनि भनिन्छ।", descEn: "Couples hoping for a child light lamps here, so the temple is also called Santaneshwor Mahadev.", typeNe: "तीर्थ", typeEn: "Pilgrimage", infoLink: "https://thehimalayantimes.com/nepal/ishaneshwar-mahadev-temple-reconstructed-in-lamjung/", img: "" },
      { placeNe: "ठूलो ढुङ्गा", placeEn: "Thulo Dhunga", descNe: "मन्दिरबाट करिब ५०० मिटर टाढा मादी नदी किनारमा रहेको शिलालेखसहितको ठूलो ढुङ्गा।", descEn: "A large rock with an old inscription beside the Madi River, about 500 metres from the temple.", typeNe: "सम्पदा", typeEn: "Heritage", infoLink: "https://english.ratopati.com/story/40045", img: "" },
    ],
  },
  kwholasothar: {
    primaryNe: "घलेगाउँ, गुरुङ बस्ती",
    primaryEn: "Ghalegaun, Gurung village",
    primaryDescNe: "करिब २,१०० मिटर उचाइको डाँडामा रहेको गुरुङ बस्ती, सामुदायिक होमस्टे र हिमाल दृश्यका लागि देशभर प्रसिद्ध।",
    primaryDescEn: "A Gurung hilltop village at about 2,100 m, known across Nepal for its community homestays and mountain views.",
    primaryImg: "/places/ghalegaun-2025.jpg",
    attractions: [
      { placeNe: "गुरुङ होमस्टे", placeEn: "Gurung homestay", descNe: "स्थानीय परिवारसँग बस्ने, घरकै खाना खाने र गुरुङ गीत तथा नाच हेर्ने अवसर।", descEn: "Stay with a local family, eat home-cooked food and see Gurung song and dance.", typeNe: "होमस्टे", typeEn: "Homestay", infoLink: "https://thehimalayantimes.com/nepal/gurung-heritage-powers-lamjungs-rural-tourism-economy", img: "" },
      { placeNe: "सूर्योदय दृश्यस्थल", placeEn: "Sunrise viewpoint", descNe: "दृश्यावलोकन टावरबाट गाउँ र लमजुङ हिमालको दृश्य देखिन्छ।", descEn: "The viewing tower looks over the village to the Lamjung Himal range.", typeNe: "दृश्यस्थल", typeEn: "Viewpoint", infoLink: "https://kathmandupost.com/travel/2019/05/23/when-in-ghale-gaun-do-as-the-locals-do", img: "" },
    ],
  },
  dudhpokhari: {
    primaryNe: "दूधपोखरी, पवित्र ताल",
    primaryEn: "Dudhpokhari, sacred lake",
    primaryDescNe: "हिमालचुली मुनि रहेको पवित्र ताल, जसको नामबाट गाउँपालिकाको नाम रहेको हो।",
    primaryDescEn: "A sacred high lake below Himalchuli that gives the municipality its name, which means “milk lake”.",
    primaryImg: "/places/dudhpokhari-view.jpg",
    attractions: [
      { placeNe: "जनै पूर्णिमा मेला", placeEn: "Janai Purnima pilgrimage", descNe: "जनै पूर्णिमामा (साउन–भदौ) भक्तजन तालमा स्नान र पूजा गर्न उकालो चढ्छन्।", descEn: "Pilgrims walk up to bathe and worship at the lake on Janai Purnima, usually in August.", typeNe: "तीर्थ", typeEn: "Pilgrimage", infoLink: "https://en.wikipedia.org/wiki/Dudhpokhari", img: "" },
      { placeNe: "माथिल्लो दोर्दीतर्फको पदयात्रा", placeEn: "Walks towards upper Dordi", descNe: "यहाँबाट माथिल्लो दोर्दीका ताल र खर्कतर्फ जाने पदमार्गमा पुग्न सकिन्छ।", descEn: "Trails from here join the routes to the high lakes and pastures of upper Dordi.", typeNe: "पदयात्रा", typeEn: "Trekking", infoLink: "https://kathmandupost.com/money/2025/10/11/meme-pokhari-cultural-trail-launched-in-dordi", img: "" },
    ],
  },
  marsyangdi: {
    primaryNe: "स्याङ्गेमा मर्स्याङ्दी नदी",
    primaryEn: "Marsyangdi River at Syange",
    primaryDescNe: "गाउँपालिकाको नाम रहेको नदी। अन्नपूर्ण पदमार्ग यसै उपत्यका हुँदै बाहुनडाँडा, स्याङ्गे र जगत पुग्छ।",
    primaryDescEn: "The river that gives the municipality its name. The Annapurna Circuit follows its valley through Bahundanda, Syange and Jagat.",
    primaryImg: "/places/syange-marsyangdi.jpg",
    attractions: [
      { placeNe: "घनपोखरा", placeEn: "Ghanpokhara", descNe: "मर्स्याङ्दी–१ मा करिब २,१५० मिटर उचाइमा रहेको होमस्टे सुविधा भएको गुरुङ गाउँ।", descEn: "A Gurung village with homestays at about 2,150 m, in Marsyangdi-1.", typeNe: "होमस्टे", typeEn: "Homestay", infoLink: "https://ekantipur.com/business/2024/08/30/en/ghanpokhara-homestay-in-lamjung-will-be-made-more-manageable-06-05.html", img: "" },
      { placeNe: "कायाकिङ र र‍्याफ्टिङ", placeEn: "White-water kayaking and rafting", descNe: "कडा छालका लागि चिनिएको नदी, तर जलविद्युत् बाँधले केही खण्डमा पानी घटेको छ। कुन खण्ड खुला छ, सञ्चालकलाई सोध्नुहोस्।", descEn: "Known for hard rapids, but hydropower dams have cut the flow on some stretches. Ask an operator which section is open.", typeNe: "जलखेल", typeEn: "Water sports", infoLink: "https://dialogue.earth/en/energy/portrait-of-a-dying-river/", img: "" },
    ],
  },
  dordi: {
    primaryNe: "मेमे पोखरी, पवित्र ताल",
    primaryEn: "Meme Pokhari, sacred lake",
    primaryDescNe: "दोर्दी–७ मा हिमालचुली मुनि ४,३०० मिटरभन्दा माथि रहेको पवित्र ताल। सडकबाट करिब तीन दिनको पैदल यात्रा।",
    primaryDescEn: "A holy lake below Himalchuli in Dordi-7, more than 4,300 m up and about three days’ walk from the road.",
    primaryImg: "/places/meme-pokhari.jpg",
    attractions: [
      { placeNe: "मेमे पोखरी सांस्कृतिक पदमार्ग", placeEn: "Meme Pokhari Cultural Trail", descNe: "गुरुङ गाउँ, वन र लेकाली खर्क हुँदै जाने पदमार्ग, २०८२ असोजमा सुरु गरिएको।", descEn: "A trekking route launched in October 2025 through Gurung villages, forest and high pasture.", typeNe: "पदयात्रा", typeEn: "Trekking", infoLink: "https://kathmandupost.com/money/2025/10/11/meme-pokhari-cultural-trail-launched-in-dordi", img: "" },
      { placeNe: "दोर्दी हिमाल पदयात्रा", placeEn: "Dordi Himal trek", descNe: "अन्नपूर्ण पदमार्गको विकल्पका रूपमा विकास हुँदै गरेको नयाँ पदमार्ग।", descEn: "A new route being developed as an alternative to the Annapurna Circuit.", typeNe: "पदयात्रा", typeEn: "Trekking", infoLink: "https://ekantipur.com/business/2026/03/31/en/dordi-himal-trek-could-be-an-alternative-to-annapurna-circuit-42-10.html", img: "" },
    ],
  },
  sundarbazar: {
    primaryNe: "सुन्दरबजार, शिक्षा र व्यापार केन्द्र",
    primaryEn: "Sundarbazar, campus and market town",
    primaryDescNe: "डुम्रे–बेसीशहर सडकमा पर्ने व्यस्त बजार र कृषि शिक्षा तथा अनुसन्धान हुने लमजुङ क्याम्पस रहेको सहर।",
    primaryDescEn: "A busy market town on the Dumre–Besisahar road and home to Lamjung Campus, where agriculture is taught and researched.",
    primaryImg: "/places/sundarbazar.jpg",
    attractions: [
      { placeNe: "लमजुङ क्याम्पस", placeEn: "Lamjung Campus", descNe: "त्रिभुवन विश्वविद्यालयअन्तर्गतको कृषि क्याम्पस।", descEn: "An agriculture campus of Tribhuvan University.", typeNe: "शिक्षा", typeEn: "Education", infoLink: "https://www.google.com/search?q=lamjung+campus+iaas+sundarbazar", img: "" },
      { placeNe: "स्थानीय बजार", placeEn: "Local market", descNe: "वरपरका गाउँका ताजा कृषि उपज र दैनिक उपभोग्य सामान।", descEn: "Fresh produce and everyday goods from the surrounding villages.", typeNe: "बजार", typeEn: "Market", infoLink: "https://www.google.com/search?q=sundarbazar+market+lamjung", img: "" },
    ],
  },
  rainas: {
    primaryNe: "राइनासकोट, ऐतिहासिक किल्ला र गाउँ",
    primaryEn: "Rainaskot, hilltop fort village",
    primaryDescNe: "राइनास–९ मा करिब १,७०० मिटर उचाइमा रहेको गुरुङ गाउँ र लमजुङ राज्यको पुरानो किल्ला, अहिले होमस्टेका लागि चिनिन्छ।",
    primaryDescEn: "A Gurung village and old fort of the Lamjung kingdom in Rainas-9, about 1,700 m up, now known for its homestays.",
    primaryImg: "/places/rainas.jpg",
    attractions: [
      { placeNe: "राइनासकोट किल्ला", placeEn: "Rainaskot fort", descNe: "यशोब्रह्म शाहले स्थापना गरेको लमजुङ राज्यको किल्ला। यसै डाँडामा कालिका मन्दिर पनि छ।", descEn: "A stronghold of the Lamjung kingdom founded by Yasobrahma Shah. Kalika temple stands on the same hill.", typeNe: "ऐतिहासिक स्थल", typeEn: "Historic site", infoLink: "https://tourisminfonepal.com/rainaskot-emerging-as-tourist-destination/", img: "" },
      { placeNe: "होमस्टे र हिमाल दृश्य", placeEn: "Homestay and mountain views", descNe: "२०७२ सालको भूकम्पपछि पुनर्निर्माण गरिएका घरमा होमस्टे चल्छ; अन्नपूर्ण, माछापुच्छ्रे र मनास्लु देखिन्छन्।", descEn: "Homes rebuilt after the 2015 earthquake now host guests, with views of Annapurna, Machhapuchhre and Manaslu.", typeNe: "होमस्टे", typeEn: "Homestay", infoLink: "https://english.onlinekhabar.com/how-an-earthquake-gave-a-nepali-village-a-new-life.html", img: "" },
    ],
  },
};
