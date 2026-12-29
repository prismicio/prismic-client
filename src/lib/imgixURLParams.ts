// Maintained by hand. Copied from `imgix-url-builder`, which generated it from `imgix-url-params`.

export type Ratio = `${number}:${number}`
export type ColorKeyword =
	| "aliceblue"
	| "antiquewhite"
	| "aqua"
	| "aquamarine"
	| "azure"
	| "beige"
	| "bisque"
	| "black"
	| "blanchedalmond"
	| "blue"
	| "blueviolet"
	| "brown"
	| "burlywood"
	| "cadetblue"
	| "chartreuse"
	| "chocolate"
	| "coral"
	| "cornflowerblue"
	| "cornsilk"
	| "crimson"
	| "cyan"
	| "darkblue"
	| "darkcyan"
	| "darkgoldenrod"
	| "darkgray"
	| "darkgreen"
	| "darkgrey"
	| "darkkhaki"
	| "darkmagenta"
	| "darkolivegreen"
	| "darkorange"
	| "darkorchid"
	| "darkred"
	| "darksalmon"
	| "darkseagreen"
	| "darkslateblue"
	| "darkslategray"
	| "darkslategrey"
	| "darkturquoise"
	| "darkviolet"
	| "deeppink"
	| "deepskyblue"
	| "dimgray"
	| "dimgrey"
	| "dodgerblue"
	| "firebrick"
	| "floralwhite"
	| "forestgreen"
	| "fuchsia"
	| "gainsboro"
	| "ghostwhite"
	| "gold"
	| "goldenrod"
	| "gray"
	| "green"
	| "greenyellow"
	| "grey"
	| "honeydew"
	| "hotpink"
	| "imgixorange"
	| "imgixblue"
	| "indianred"
	| "indigo"
	| "ivory"
	| "khaki"
	| "lavender"
	| "lavenderblush"
	| "lawngreen"
	| "lemonchiffon"
	| "lightblue"
	| "lightcoral"
	| "lightcyan"
	| "lightgoldenrodyellow"
	| "lightgray"
	| "lightgreen"
	| "lightgrey"
	| "lightpink"
	| "lightsalmon"
	| "lightseagreen"
	| "lightskyblue"
	| "lightslategray"
	| "lightslategrey"
	| "lightsteelblue"
	| "lightyellow"
	| "lime"
	| "limegreen"
	| "linen"
	| "magenta"
	| "maroon"
	| "mediumaquamarine"
	| "mediumblue"
	| "mediumorchid"
	| "mediumpurple"
	| "mediumseagreen"
	| "mediumslateblue"
	| "mediumspringgreen"
	| "mediumturquoise"
	| "mediumvioletred"
	| "midnightblue"
	| "mintcream"
	| "mistyrose"
	| "moccasin"
	| "navajowhite"
	| "navy"
	| "oldlace"
	| "olive"
	| "olivedrab"
	| "orange"
	| "orangered"
	| "orchid"
	| "palegoldenrod"
	| "palegreen"
	| "paleturquoise"
	| "palevioletred"
	| "papayawhip"
	| "peachpuff"
	| "peru"
	| "pink"
	| "plum"
	| "powderblue"
	| "purple"
	| "rebeccapurple"
	| "red"
	| "rosybrown"
	| "royalblue"
	| "saddlebrown"
	| "salmon"
	| "sandybrown"
	| "seagreen"
	| "seashell"
	| "sienna"
	| "silver"
	| "skyblue"
	| "slateblue"
	| "slategray"
	| "slategrey"
	| "snow"
	| "springgreen"
	| "steelblue"
	| "tan"
	| "teal"
	| "thistle"
	| "tomato"
	| "turquoise"
	| "violet"
	| "wheat"
	| "white"
	| "whitesmoke"
	| "yellow"
	| "yellowgreen"
export type Font =
	| "AlBayan"
	| "AlBayan-Bold"
	| "AlNile"
	| "AlNile-Bold"
	| "AlTarikh"
	| "AmericanTypewriter"
	| "AmericanTypewriter-Bold"
	| "AmericanTypewriter-Condensed"
	| "AmericanTypewriter-CondensedBold"
	| "AmericanTypewriter-CondensedLight"
	| "AmericanTypewriter-Light"
	| "AmericanTypewriter-Semibold"
	| "AndaleMono"
	| "Apple-Chancery"
	| "AppleBraille"
	| "AppleBraille-Outline6Dot"
	| "AppleBraille-Outline8Dot"
	| "AppleBraille-Pinpoint6Dot"
	| "AppleBraille-Pinpoint8Dot"
	| "AppleColorEmoji"
	| "AppleGothic"
	| "AppleMyungjo"
	| "AppleSDGothicNeo-Bold"
	| "AppleSDGothicNeo-ExtraBold"
	| "AppleSDGothicNeo-Heavy"
	| "AppleSDGothicNeo-Light"
	| "AppleSDGothicNeo-Medium"
	| "AppleSDGothicNeo-Regular"
	| "AppleSDGothicNeo-SemiBold"
	| "AppleSDGothicNeo-Thin"
	| "AppleSDGothicNeo-UltraLight"
	| "AppleSymbols"
	| "AquaKana"
	| "AquaKana-Bold"
	| "Arial-Black"
	| "Arial-BoldItalicMT"
	| "Arial-BoldMT"
	| "Arial-ItalicMT"
	| "ArialHebrew"
	| "ArialHebrew-Bold"
	| "ArialHebrew-Light"
	| "ArialHebrewScholar"
	| "ArialHebrewScholar-Bold"
	| "ArialHebrewScholar-Light"
	| "ArialMT"
	| "ArialNarrow"
	| "ArialNarrow-Bold"
	| "ArialNarrow-BoldItalic"
	| "ArialNarrow-Italic"
	| "ArialRoundedMTBold"
	| "ArialUnicodeMS"
	| "Athelas-Bold"
	| "Athelas-BoldItalic"
	| "Athelas-Italic"
	| "Athelas-Regular"
	| "Avenir-Black"
	| "Avenir-BlackOblique"
	| "Avenir-Book"
	| "Avenir-BookOblique"
	| "Avenir-Heavy"
	| "Avenir-HeavyOblique"
	| "Avenir-Light"
	| "Avenir-LightOblique"
	| "Avenir-Medium"
	| "Avenir-MediumOblique"
	| "Avenir-Oblique"
	| "Avenir-Roman"
	| "AvenirNext-Bold"
	| "AvenirNext-BoldItalic"
	| "AvenirNext-DemiBold"
	| "AvenirNext-DemiBoldItalic"
	| "AvenirNext-Heavy"
	| "AvenirNext-HeavyItalic"
	| "AvenirNext-Italic"
	| "AvenirNext-Medium"
	| "AvenirNext-MediumItalic"
	| "AvenirNext-Regular"
	| "AvenirNext-UltraLight"
	| "AvenirNext-UltraLightItalic"
	| "AvenirNextCondensed-Bold"
	| "AvenirNextCondensed-BoldItalic"
	| "AvenirNextCondensed-DemiBold"
	| "AvenirNextCondensed-DemiBoldItalic"
	| "AvenirNextCondensed-Heavy"
	| "AvenirNextCondensed-HeavyItalic"
	| "AvenirNextCondensed-Italic"
	| "AvenirNextCondensed-Medium"
	| "AvenirNextCondensed-MediumItalic"
	| "AvenirNextCondensed-Regular"
	| "AvenirNextCondensed-UltraLight"
	| "AvenirNextCondensed-UltraLightItalic"
	| "Ayuthaya"
	| "BIZUDGothic-Bold"
	| "BIZUDGothic-Regular"
	| "BIZUDMincho-Regular"
	| "BIZUDPGothic-Bold"
	| "BIZUDPGothic-Regular"
	| "BIZUDPMincho-Regular"
	| "Baghdad"
	| "BanglaMN"
	| "BanglaMN-Bold"
	| "BanglaSangamMN"
	| "BanglaSangamMN-Bold"
	| "Baskerville"
	| "Baskerville-Bold"
	| "Baskerville-BoldItalic"
	| "Baskerville-Italic"
	| "Baskerville-SemiBold"
	| "Baskerville-SemiBoldItalic"
	| "Beirut"
	| "BigCaslon-Medium"
	| "BodoniOrnamentsITCTT"
	| "BodoniSvtyTwoITCTT-Bold"
	| "BodoniSvtyTwoITCTT-Book"
	| "BodoniSvtyTwoITCTT-BookIta"
	| "BodoniSvtyTwoOSITCTT-Bold"
	| "BodoniSvtyTwoOSITCTT-Book"
	| "BodoniSvtyTwoOSITCTT-BookIt"
	| "BodoniSvtyTwoSCITCTT-Book"
	| "BradleyHandITCTT-Bold"
	| "BrushScriptMT"
	| "C059-BdIta"
	| "C059-Bold"
	| "C059-Italic"
	| "C059-Roman"
	| "CenturySchL-Bold"
	| "CenturySchL-BoldItal"
	| "CenturySchL-Ital"
	| "CenturySchL-Roma"
	| "Chalkboard"
	| "Chalkboard-Bold"
	| "ChalkboardSE-Bold"
	| "ChalkboardSE-Light"
	| "ChalkboardSE-Regular"
	| "Chalkduster"
	| "Charter-Black"
	| "Charter-BlackItalic"
	| "Charter-Bold"
	| "Charter-BoldItalic"
	| "Charter-Italic"
	| "Charter-Roman"
	| "Cochin"
	| "Cochin-Bold"
	| "Cochin-BoldItalic"
	| "Cochin-Italic"
	| "ComicSansMS"
	| "ComicSansMS-Bold"
	| "Copperplate"
	| "Copperplate-Bold"
	| "Copperplate-Light"
	| "CorsivaHebrew"
	| "CorsivaHebrew-Bold"
	| "Courier"
	| "Courier-Bold"
	| "Courier-BoldOblique"
	| "Courier-Oblique"
	| "CourierNewPS-BoldItalicMT"
	| "CourierNewPS-BoldMT"
	| "CourierNewPS-ItalicMT"
	| "CourierNewPSMT"
	| "D050000L"
	| "DFWaWaSC-W5"
	| "DFWaWaTC-W5"
	| "DINAlternate-Bold"
	| "DINCondensed-Bold"
	| "Damascus"
	| "DamascusBold"
	| "DamascusLight"
	| "DamascusMedium"
	| "DamascusSemiBold"
	| "DecoTypeNaskh"
	| "DejaVuSans"
	| "DejaVuSans-Bold"
	| "DejaVuSansMono"
	| "DejaVuSansMono-Bold"
	| "DejaVuSerif"
	| "DejaVuSerif-Bold"
	| "DelaGothicOne-Regular"
	| "DevanagariMT"
	| "DevanagariMT-Bold"
	| "DevanagariSangamMN"
	| "DevanagariSangamMN-Bold"
	| "Didot"
	| "Didot-Bold"
	| "Didot-Italic"
	| "Dingbats"
	| "DiwanKufi"
	| "DiwanMishafi"
	| "DiwanMishafiGold"
	| "DiwanThuluth"
	| "DotGothic16-Regular"
	| "DroidSansFallback"
	| "EuphemiaUCAS"
	| "EuphemiaUCAS-Bold"
	| "EuphemiaUCAS-Italic"
	| "FZLTTHB--B51-0"
	| "FZLTTHK--GBK1-0"
	| "FZLTXHB--B51-0"
	| "FZLTXHK--GBK1-0"
	| "FZLTZHB--B51-0"
	| "FZLTZHK--GBK1-0"
	| "Farah"
	| "Farisi"
	| "FreeMono"
	| "FreeMonoBold"
	| "FreeMonoBoldOblique"
	| "FreeMonoOblique"
	| "FreeSans"
	| "FreeSansBold"
	| "FreeSansBoldOblique"
	| "FreeSansOblique"
	| "FreeSerif"
	| "FreeSerifBold"
	| "FreeSerifBoldItalic"
	| "FreeSerifItalic"
	| "Futura-Bold"
	| "Futura-CondensedExtraBold"
	| "Futura-CondensedMedium"
	| "Futura-Medium"
	| "Futura-MediumItalic"
	| "Galvji"
	| "Galvji-Bold"
	| "Galvji-BoldOblique"
	| "Galvji-Oblique"
	| "GeezaPro"
	| "GeezaPro-Bold"
	| "Geneva"
	| "Georgia"
	| "Georgia-Bold"
	| "Georgia-BoldItalic"
	| "Georgia-Italic"
	| "GillSans"
	| "GillSans-Bold"
	| "GillSans-BoldItalic"
	| "GillSans-Italic"
	| "GillSans-Light"
	| "GillSans-LightItalic"
	| "GillSans-SemiBold"
	| "GillSans-SemiBoldItalic"
	| "GillSans-UltraBold"
	| "GujaratiMT"
	| "GujaratiMT-Bold"
	| "GujaratiSangamMN"
	| "GujaratiSangamMN-Bold"
	| "GurmukhiMN"
	| "GurmukhiMN-Bold"
	| "GurmukhiSangamMN"
	| "GurmukhiSangamMN-Bold"
	| "HachiMaruPop-Regular"
	| "HannotateSC-W5"
	| "HannotateSC-W7"
	| "HannotateTC-W5"
	| "HannotateTC-W7"
	| "HanziPenSC-W3"
	| "HanziPenSC-W5"
	| "HanziPenTC-W3"
	| "HanziPenTC-W5"
	| "Helvetica"
	| "Helvetica-Bold"
	| "Helvetica-BoldOblique"
	| "Helvetica-Light"
	| "Helvetica-LightOblique"
	| "Helvetica-Oblique"
	| "HelveticaNeue"
	| "HelveticaNeue-Bold"
	| "HelveticaNeue-BoldItalic"
	| "HelveticaNeue-CondensedBlack"
	| "HelveticaNeue-CondensedBold"
	| "HelveticaNeue-Italic"
	| "HelveticaNeue-Light"
	| "HelveticaNeue-LightItalic"
	| "HelveticaNeue-Medium"
	| "HelveticaNeue-MediumItalic"
	| "HelveticaNeue-Thin"
	| "HelveticaNeue-ThinItalic"
	| "HelveticaNeue-UltraLight"
	| "HelveticaNeue-UltraLightItalic"
	| "Herculanum"
	| "HinaMincho-Regular"
	| "HiraKakuPro-W3"
	| "HiraKakuPro-W6"
	| "HiraKakuProN-W3"
	| "HiraKakuProN-W6"
	| "HiraKakuStd-W8"
	| "HiraKakuStdN-W8"
	| "HiraMaruPro-W4"
	| "HiraMaruProN-W4"
	| "HiraMinPro-W3"
	| "HiraMinPro-W6"
	| "HiraMinProN-W3"
	| "HiraMinProN-W6"
	| "HiraginoSans-W0"
	| "HiraginoSans-W1"
	| "HiraginoSans-W2"
	| "HiraginoSans-W3"
	| "HiraginoSans-W4"
	| "HiraginoSans-W5"
	| "HiraginoSans-W6"
	| "HiraginoSans-W7"
	| "HiraginoSans-W8"
	| "HiraginoSans-W9"
	| "HiraginoSansGB-W3"
	| "HiraginoSansGB-W6"
	| "HoeflerText-Black"
	| "HoeflerText-BlackItalic"
	| "HoeflerText-Italic"
	| "HoeflerText-Ornaments"
	| "HoeflerText-Regular"
	| "IBMPlexSansJP-Bold"
	| "IBMPlexSansJP-ExtraLight"
	| "IBMPlexSansJP-Light"
	| "IBMPlexSansJP-Medium"
	| "IBMPlexSansJP-Regular"
	| "IBMPlexSansJP-SemiBold"
	| "IBMPlexSansJP-Thin"
	| "ITFDevanagari-Bold"
	| "ITFDevanagari-Book"
	| "ITFDevanagari-Demi"
	| "ITFDevanagari-Light"
	| "ITFDevanagari-Medium"
	| "ITFDevanagariMarathi-Bold"
	| "ITFDevanagariMarathi-Book"
	| "ITFDevanagariMarathi-Demi"
	| "ITFDevanagariMarathi-Light"
	| "ITFDevanagariMarathi-Medium"
	| "Impact"
	| "InaiMathi"
	| "InaiMathi-Bold"
	| "IowanOldStyle-Black"
	| "IowanOldStyle-BlackItalic"
	| "IowanOldStyle-Bold"
	| "IowanOldStyle-BoldItalic"
	| "IowanOldStyle-Italic"
	| "IowanOldStyle-Roman"
	| "IowanOldStyle-Titling"
	| "JCHEadA"
	| "JCfg"
	| "JCkg"
	| "JCsmPC"
	| "Kailasa"
	| "Kailasa-Bold"
	| "KaiseiDecol-Bold"
	| "KaiseiDecol-Medium"
	| "KaiseiDecol-Regular"
	| "KaiseiHarunoUmi-Bold"
	| "KaiseiHarunoUmi-Medium"
	| "KaiseiHarunoUmi-Regular"
	| "KaiseiOpti-Bold"
	| "KaiseiOpti-Medium"
	| "KaiseiOpti-Regular"
	| "KaiseiTokumin-Bold"
	| "KaiseiTokumin-ExtraBold"
	| "KaiseiTokumin-Medium"
	| "KaiseiTokumin-Regular"
	| "KannadaMN"
	| "KannadaMN-Bold"
	| "KannadaSangamMN"
	| "KannadaSangamMN-Bold"
	| "Kefa-Bold"
	| "Kefa-Regular"
	| "KhmerMN"
	| "KhmerMN-Bold"
	| "KhmerSangamMN"
	| "KiwiMaru-Light"
	| "KiwiMaru-Medium"
	| "KiwiMaru-Regular"
	| "Klee-Demibold"
	| "Klee-Medium"
	| "KleeOne-Regular"
	| "KleeOne-SemiBold"
	| "KohinoorBangla-Bold"
	| "KohinoorBangla-Light"
	| "KohinoorBangla-Medium"
	| "KohinoorBangla-Regular"
	| "KohinoorBangla-Semibold"
	| "KohinoorDevanagari-Bold"
	| "KohinoorDevanagari-Light"
	| "KohinoorDevanagari-Medium"
	| "KohinoorDevanagari-Regular"
	| "KohinoorDevanagari-Semibold"
	| "KohinoorGujarati-Bold"
	| "KohinoorGujarati-Light"
	| "KohinoorGujarati-Medium"
	| "KohinoorGujarati-Regular"
	| "KohinoorGujarati-Semibold"
	| "KohinoorTelugu-Bold"
	| "KohinoorTelugu-Light"
	| "KohinoorTelugu-Medium"
	| "KohinoorTelugu-Regular"
	| "KohinoorTelugu-Semibold"
	| "Kokonor"
	| "Kosugi-Regular"
	| "KosugiMaru-Regular"
	| "Krungthep"
	| "KufiStandardGK"
	| "LaoMN"
	| "LaoMN-Bold"
	| "LaoSangamMN"
	| "LastResort"
	| "Lato-Black"
	| "Lato-BlackItalic"
	| "Lato-Bold"
	| "Lato-BoldItalic"
	| "Lato-Hairline"
	| "Lato-HairlineItalic"
	| "Lato-Heavy"
	| "Lato-HeavyItalic"
	| "Lato-Italic"
	| "Lato-Light"
	| "Lato-LightItalic"
	| "Lato-Medium"
	| "Lato-MediumItalic"
	| "Lato-Regular"
	| "Lato-Semibold"
	| "Lato-SemiboldItalic"
	| "Lato-Thin"
	| "Lato-ThinItalic"
	| "LiHeiPro"
	| "LiSongPro"
	| "LiberationMono"
	| "LiberationMono-Bold"
	| "LiberationMono-BoldItalic"
	| "LiberationMono-Italic"
	| "LiberationSans"
	| "LiberationSans-Bold"
	| "LiberationSans-BoldItalic"
	| "LiberationSans-Italic"
	| "LiberationSansNarrow"
	| "LiberationSansNarrow-Bold"
	| "LiberationSansNarrow-BoldItalic"
	| "LiberationSansNarrow-Italic"
	| "LiberationSerif"
	| "LiberationSerif-Bold"
	| "LiberationSerif-BoldItalic"
	| "LiberationSerif-Italic"
	| "LucidaGrande"
	| "LucidaGrande-Bold"
	| "Luminari-Regular"
	| "MPLUS1-Black"
	| "MPLUS1-Bold"
	| "MPLUS1-ExtraBold"
	| "MPLUS1-ExtraLight"
	| "MPLUS1-Light"
	| "MPLUS1-Medium"
	| "MPLUS1-Regular"
	| "MPLUS1-SemiBold"
	| "MPLUS1-Thin"
	| "MPLUS1Code-Bold"
	| "MPLUS1Code-ExtraLight"
	| "MPLUS1Code-Light"
	| "MPLUS1Code-Medium"
	| "MPLUS1Code-Regular"
	| "MPLUS1Code-SemiBold"
	| "MPLUS1Code-Thin"
	| "MPLUS1p-Black"
	| "MPLUS1p-Bold"
	| "MPLUS1p-ExtraBold"
	| "MPLUS1p-Light"
	| "MPLUS1p-Medium"
	| "MPLUS1p-Regular"
	| "MPLUS1p-Thin"
	| "MPLUS2-Black"
	| "MPLUS2-Bold"
	| "MPLUS2-ExtraBold"
	| "MPLUS2-ExtraLight"
	| "MPLUS2-Light"
	| "MPLUS2-Medium"
	| "MPLUS2-Regular"
	| "MPLUS2-SemiBold"
	| "MPLUS2-Thin"
	| "MalayalamMN"
	| "MalayalamMN-Bold"
	| "MalayalamSangamMN"
	| "MalayalamSangamMN-Bold"
	| "Marion-Bold"
	| "Marion-Italic"
	| "Marion-Regular"
	| "MarkerFelt-Thin"
	| "MarkerFelt-Wide"
	| "Menlo-Bold"
	| "Menlo-BoldItalic"
	| "Menlo-Italic"
	| "Menlo-Regular"
	| "MicrosoftSansSerif"
	| "MochiyPopOne-Regular"
	| "MochiyPopPOne-Regular"
	| "Monaco"
	| "MonotypeGurmukhi"
	| "Mshtakan"
	| "MshtakanBold"
	| "MshtakanBoldOblique"
	| "MshtakanOblique"
	| "MuktaMahee-Bold"
	| "MuktaMahee-ExtraBold"
	| "MuktaMahee-ExtraLight"
	| "MuktaMahee-Light"
	| "MuktaMahee-Medium"
	| "MuktaMahee-Regular"
	| "MuktaMahee-SemiBold"
	| "Muna"
	| "MunaBlack"
	| "MunaBold"
	| "Murecho-Black"
	| "Murecho-Bold"
	| "Murecho-ExtraBold"
	| "Murecho-ExtraLight"
	| "Murecho-Light"
	| "Murecho-Medium"
	| "Murecho-Regular"
	| "Murecho-SemiBold"
	| "Murecho-Thin"
	| "MyanmarMN"
	| "MyanmarMN-Bold"
	| "MyanmarSangamMN"
	| "MyanmarSangamMN-Bold"
	| "Nadeem"
	| "NanumBrush"
	| "NanumGothic"
	| "NanumGothicBold"
	| "NanumGothicExtraBold"
	| "NanumMyeongjo"
	| "NanumMyeongjoBold"
	| "NanumMyeongjoExtraBold"
	| "NanumPen"
	| "NewPeninimMT"
	| "NewPeninimMT-Bold"
	| "NewPeninimMT-BoldInclined"
	| "NewPeninimMT-Inclined"
	| "NewTegomin-Regular"
	| "NimbusMonL-Bold"
	| "NimbusMonL-BoldObli"
	| "NimbusMonL-Regu"
	| "NimbusMonL-ReguObli"
	| "NimbusMonoPS-Bold"
	| "NimbusMonoPS-BoldItalic"
	| "NimbusMonoPS-Italic"
	| "NimbusMonoPS-Regular"
	| "NimbusRomNo9L-Medi"
	| "NimbusRomNo9L-MediItal"
	| "NimbusRomNo9L-Regu"
	| "NimbusRomNo9L-ReguItal"
	| "NimbusRoman-Bold"
	| "NimbusRoman-BoldItalic"
	| "NimbusRoman-Italic"
	| "NimbusRoman-Regular"
	| "NimbusSanL-Bold"
	| "NimbusSanL-BoldCond"
	| "NimbusSanL-BoldCondItal"
	| "NimbusSanL-BoldItal"
	| "NimbusSanL-Regu"
	| "NimbusSanL-ReguCond"
	| "NimbusSanL-ReguCondItal"
	| "NimbusSanL-ReguItal"
	| "NimbusSans-Bold"
	| "NimbusSans-BoldItalic"
	| "NimbusSans-Italic"
	| "NimbusSans-Regular"
	| "NimbusSansNarrow-Bold"
	| "NimbusSansNarrow-BoldOblique"
	| "NimbusSansNarrow-Oblique"
	| "NimbusSansNarrow-Regular"
	| "Noteworthy-Bold"
	| "Noteworthy-Light"
	| "NotoMono"
	| "NotoNastaliqUrdu"
	| "NotoNastaliqUrdu-Bold"
	| "NotoSansArmenian-Black"
	| "NotoSansArmenian-Bold"
	| "NotoSansArmenian-ExtraBold"
	| "NotoSansArmenian-ExtraLight"
	| "NotoSansArmenian-Light"
	| "NotoSansArmenian-Medium"
	| "NotoSansArmenian-Regular"
	| "NotoSansArmenian-SemiBold"
	| "NotoSansArmenian-Thin"
	| "NotoSansAvestan-Regular"
	| "NotoSansBamum-Regular"
	| "NotoSansBatak-Regular"
	| "NotoSansBrahmi-Regular"
	| "NotoSansBuginese-Regular"
	| "NotoSansBuhid-Regular"
	| "NotoSansCarian-Regular"
	| "NotoSansChakma-Regular"
	| "NotoSansCham-Regular"
	| "NotoSansCoptic-Regular"
	| "NotoSansCuneiform-Regular"
	| "NotoSansCypriot-Regular"
	| "NotoSansEgyptianHieroglyphs-Regular"
	| "NotoSansGlagolitic-Regular"
	| "NotoSansGothic-Regular"
	| "NotoSansHanunoo-Regular"
	| "NotoSansImperialAramaic-Regular"
	| "NotoSansInscriptionalPahlavi-Regular"
	| "NotoSansInscriptionalParthian-Regular"
	| "NotoSansJP-Black"
	| "NotoSansJP-Bold"
	| "NotoSansJP-Light"
	| "NotoSansJP-Medium"
	| "NotoSansJP-Regular"
	| "NotoSansJP-Thin"
	| "NotoSansJavanese-Regular"
	| "NotoSansKaithi-Regular"
	| "NotoSansKannada-Black"
	| "NotoSansKannada-Bold"
	| "NotoSansKannada-ExtraBold"
	| "NotoSansKannada-ExtraLight"
	| "NotoSansKannada-Light"
	| "NotoSansKannada-Medium"
	| "NotoSansKannada-Regular"
	| "NotoSansKannada-SemiBold"
	| "NotoSansKannada-Thin"
	| "NotoSansKayahLi-Regular"
	| "NotoSansKharoshthi-Regular"
	| "NotoSansLepcha-Regular"
	| "NotoSansLimbu-Regular"
	| "NotoSansLinearB-Regular"
	| "NotoSansLisu-Regular"
	| "NotoSansLycian-Regular"
	| "NotoSansLydian-Regular"
	| "NotoSansMandaic-Regular"
	| "NotoSansMeeteiMayek-Regular"
	| "NotoSansMongolian"
	| "NotoSansMyanmar-Black"
	| "NotoSansMyanmar-Bold"
	| "NotoSansMyanmar-ExtraBold"
	| "NotoSansMyanmar-ExtraLight"
	| "NotoSansMyanmar-Light"
	| "NotoSansMyanmar-Medium"
	| "NotoSansMyanmar-Regular"
	| "NotoSansMyanmar-SemiBold"
	| "NotoSansMyanmar-Thin"
	| "NotoSansNKo-Regular"
	| "NotoSansNewTaiLue-Regular"
	| "NotoSansOgham-Regular"
	| "NotoSansOlChiki-Regular"
	| "NotoSansOldItalic-Regular"
	| "NotoSansOldPersian-Regular"
	| "NotoSansOldSouthArabian-Regular"
	| "NotoSansOldTurkic-Regular"
	| "NotoSansOriya"
	| "NotoSansOriya-Bold"
	| "NotoSansOsmanya-Regular"
	| "NotoSansPhagsPa-Regular"
	| "NotoSansPhoenician-Regular"
	| "NotoSansRejang-Regular"
	| "NotoSansRunic-Regular"
	| "NotoSansSamaritan-Regular"
	| "NotoSansSaurashtra-Regular"
	| "NotoSansShavian-Regular"
	| "NotoSansSundanese-Regular"
	| "NotoSansSylotiNagri-Regular"
	| "NotoSansSyriac-Regular"
	| "NotoSansTagalog-Regular"
	| "NotoSansTagbanwa-Regular"
	| "NotoSansTaiLe-Regular"
	| "NotoSansTaiTham"
	| "NotoSansTaiViet-Regular"
	| "NotoSansThaana-Regular"
	| "NotoSansTifinagh-Regular"
	| "NotoSansUgaritic-Regular"
	| "NotoSansVai-Regular"
	| "NotoSansYi-Regular"
	| "NotoSansZawgyi-Black"
	| "NotoSansZawgyi-Bold"
	| "NotoSansZawgyi-ExtraBold"
	| "NotoSansZawgyi-ExtraLight"
	| "NotoSansZawgyi-Light"
	| "NotoSansZawgyi-Medium"
	| "NotoSansZawgyi-Regular"
	| "NotoSansZawgyi-SemiBold"
	| "NotoSansZawgyi-Thin"
	| "NotoSerifBalinese-Regular"
	| "NotoSerifJP-Black"
	| "NotoSerifJP-Bold"
	| "NotoSerifJP-ExtraLight"
	| "NotoSerifJP-Light"
	| "NotoSerifJP-Medium"
	| "NotoSerifJP-Regular"
	| "NotoSerifJP-SemiBold"
	| "NotoSerifMyanmar-Black"
	| "NotoSerifMyanmar-Bold"
	| "NotoSerifMyanmar-ExtraBold"
	| "NotoSerifMyanmar-ExtraLight"
	| "NotoSerifMyanmar-Light"
	| "NotoSerifMyanmar-Medium"
	| "NotoSerifMyanmar-Regular"
	| "NotoSerifMyanmar-SemiBold"
	| "NotoSerifMyanmar-Thin"
	| "Optima-Bold"
	| "Optima-BoldItalic"
	| "Optima-ExtraBlack"
	| "Optima-Italic"
	| "Optima-Regular"
	| "OriyaMN"
	| "OriyaMN-Bold"
	| "OriyaSangamMN"
	| "OriyaSangamMN-Bold"
	| "Osaka"
	| "Osaka-Mono"
	| "P052-Bold"
	| "P052-BoldItalic"
	| "P052-Italic"
	| "P052-Roman"
	| "PTMono-Bold"
	| "PTMono-Regular"
	| "PTSans-Bold"
	| "PTSans-BoldItalic"
	| "PTSans-Caption"
	| "PTSans-CaptionBold"
	| "PTSans-Italic"
	| "PTSans-Narrow"
	| "PTSans-NarrowBold"
	| "PTSans-Regular"
	| "PTSerif-Bold"
	| "PTSerif-BoldItalic"
	| "PTSerif-Caption"
	| "PTSerif-CaptionItalic"
	| "PTSerif-Italic"
	| "PTSerif-Regular"
	| "Palatino-Bold"
	| "Palatino-BoldItalic"
	| "Palatino-Italic"
	| "Palatino-Roman"
	| "Papyrus"
	| "Papyrus-Condensed"
	| "Phosphate-Inline"
	| "Phosphate-Solid"
	| "PingFangHK-Light"
	| "PingFangHK-Medium"
	| "PingFangHK-Regular"
	| "PingFangHK-Semibold"
	| "PingFangHK-Thin"
	| "PingFangHK-Ultralight"
	| "PingFangSC-Light"
	| "PingFangSC-Medium"
	| "PingFangSC-Regular"
	| "PingFangSC-Semibold"
	| "PingFangSC-Thin"
	| "PingFangSC-Ultralight"
	| "PingFangTC-Light"
	| "PingFangTC-Medium"
	| "PingFangTC-Regular"
	| "PingFangTC-Semibold"
	| "PingFangTC-Thin"
	| "PingFangTC-Ultralight"
	| "PlantagenetCherokee"
	| "PottaOne-Regular"
	| "Raanana"
	| "RaananaBold"
	| "RampartOne-Regular"
	| "ReggaeOne-Regular"
	| "RocknRollOne-Regular"
	| "Rockwell-Bold"
	| "Rockwell-BoldItalic"
	| "Rockwell-Italic"
	| "Rockwell-Regular"
	| "RoundedMplus1c-Black"
	| "RoundedMplus1c-Bold"
	| "RoundedMplus1c-ExtraBold"
	| "RoundedMplus1c-Light"
	| "RoundedMplus1c-Medium"
	| "RoundedMplus1c-Regular"
	| "RoundedMplus1c-Thin"
	| "STBaoli-SC-Regular"
	| "STFangsong"
	| "STHeiti"
	| "STHeitiSC-Light"
	| "STHeitiSC-Medium"
	| "STHeitiTC-Light"
	| "STHeitiTC-Medium"
	| "STIXGeneral-Bold"
	| "STIXGeneral-BoldItalic"
	| "STIXGeneral-Italic"
	| "STIXGeneral-Regular"
	| "STIXIntegralsD-Bold"
	| "STIXIntegralsD-Regular"
	| "STIXIntegralsSm-Bold"
	| "STIXIntegralsSm-Regular"
	| "STIXIntegralsUp-Bold"
	| "STIXIntegralsUp-Regular"
	| "STIXIntegralsUpD-Bold"
	| "STIXIntegralsUpD-Regular"
	| "STIXIntegralsUpSm-Bold"
	| "STIXIntegralsUpSm-Regular"
	| "STIXNonUnicode-Bold"
	| "STIXNonUnicode-BoldItalic"
	| "STIXNonUnicode-Italic"
	| "STIXNonUnicode-Regular"
	| "STIXSizeFiveSym-Regular"
	| "STIXSizeFourSym-Bold"
	| "STIXSizeFourSym-Regular"
	| "STIXSizeOneSym-Bold"
	| "STIXSizeOneSym-Regular"
	| "STIXSizeThreeSym-Bold"
	| "STIXSizeThreeSym-Regular"
	| "STIXSizeTwoSym-Bold"
	| "STIXSizeTwoSym-Regular"
	| "STIXVariants-Bold"
	| "STIXVariants-Regular"
	| "STKaiTi-TC-Bold"
	| "STKaiTi-TC-Regular"
	| "STKaiti"
	| "STKaiti-SC-Black"
	| "STKaiti-SC-Bold"
	| "STKaiti-SC-Regular"
	| "STLibian-SC-Regular"
	| "STSong"
	| "STSongti-SC-Black"
	| "STSongti-SC-Bold"
	| "STSongti-SC-Light"
	| "STSongti-SC-Regular"
	| "STSongti-TC-Bold"
	| "STSongti-TC-Light"
	| "STSongti-TC-Regular"
	| "STXihei"
	| "STXingkai-SC-Bold"
	| "STXingkai-SC-Light"
	| "STYuanti-SC-Bold"
	| "STYuanti-SC-Light"
	| "STYuanti-SC-Regular"
	| "STYuanti-TC-Bold"
	| "STYuanti-TC-Light"
	| "STYuanti-TC-Regular"
	| "Sana"
	| "Sathu"
	| "SavoyeLetPlain"
	| "SawarabiGothic-Regular"
	| "SawarabiMincho-Regular"
	| "Seravek"
	| "Seravek-Bold"
	| "Seravek-BoldItalic"
	| "Seravek-ExtraLight"
	| "Seravek-ExtraLightItalic"
	| "Seravek-Italic"
	| "Seravek-Light"
	| "Seravek-LightItalic"
	| "Seravek-Medium"
	| "Seravek-MediumItalic"
	| "ShipporiAntique-Regular"
	| "ShipporiAntiqueB1-Regular"
	| "ShipporiMincho-Bold"
	| "ShipporiMincho-ExtraBold"
	| "ShipporiMincho-Medium"
	| "ShipporiMincho-Regular"
	| "ShipporiMincho-SemiBold"
	| "ShipporiMinchoB1-Bold"
	| "ShipporiMinchoB1-ExtraBold"
	| "ShipporiMinchoB1-Medium"
	| "ShipporiMinchoB1-Regular"
	| "ShipporiMinchoB1-SemiBold"
	| "ShreeDev0714"
	| "ShreeDev0714-Bold"
	| "ShreeDev0714-BoldItalic"
	| "ShreeDev0714-Italic"
	| "SignPainter-HouseScript"
	| "SignPainter-HouseScriptSemibold"
	| "Silom"
	| "SinhalaMN"
	| "SinhalaMN-Bold"
	| "SinhalaSangamMN"
	| "SinhalaSangamMN-Bold"
	| "Skia-Black"
	| "Skia-BlackCondensed"
	| "Skia-BlackExtended"
	| "Skia-Bold"
	| "Skia-Condensed"
	| "Skia-Extended"
	| "Skia-Light"
	| "Skia-LightCondensed"
	| "Skia-LightExtended"
	| "Skia-Regular"
	| "SnellRoundhand"
	| "SnellRoundhand-Black"
	| "SnellRoundhand-Bold"
	| "StandardSymL"
	| "StandardSymbolsPS"
	| "Stick-Regular"
	| "SukhumvitSet-Bold"
	| "SukhumvitSet-Light"
	| "SukhumvitSet-Medium"
	| "SukhumvitSet-SemiBold"
	| "SukhumvitSet-Text"
	| "SukhumvitSet-Thin"
	| "Superclarendon-Black"
	| "Superclarendon-BlackItalic"
	| "Superclarendon-Bold"
	| "Superclarendon-BoldItalic"
	| "Superclarendon-Italic"
	| "Superclarendon-Light"
	| "Superclarendon-LightItalic"
	| "Superclarendon-Regular"
	| "Symbol"
	| "Tahoma"
	| "Tahoma-Bold"
	| "TamilMN"
	| "TamilMN-Bold"
	| "TamilSangamMN"
	| "TamilSangamMN-Bold"
	| "TeluguMN"
	| "TeluguMN-Bold"
	| "TeluguSangamMN"
	| "TeluguSangamMN-Bold"
	| "Thonburi"
	| "Thonburi-Bold"
	| "Thonburi-Light"
	| "Times-Bold"
	| "Times-BoldItalic"
	| "Times-Italic"
	| "Times-Roman"
	| "TimesNewRomanPS-BoldItalicMT"
	| "TimesNewRomanPS-BoldMT"
	| "TimesNewRomanPS-ItalicMT"
	| "TimesNewRomanPSMT"
	| "TrainOne-Regular"
	| "Trattatello"
	| "Trebuchet-BoldItalic"
	| "TrebuchetMS"
	| "TrebuchetMS-Bold"
	| "TrebuchetMS-Italic"
	| "TsukuARdGothic-Bold"
	| "TsukuARdGothic-Regular"
	| "TsukuBRdGothic-Bold"
	| "TsukuBRdGothic-Regular"
	| "URWBookman-Demi"
	| "URWBookman-DemiItalic"
	| "URWBookman-Light"
	| "URWBookman-LightItalic"
	| "URWBookmanL-DemiBold"
	| "URWBookmanL-DemiBoldItal"
	| "URWBookmanL-Ligh"
	| "URWBookmanL-LighItal"
	| "URWChanceryL-MediItal"
	| "URWGothic-Book"
	| "URWGothic-BookOblique"
	| "URWGothic-Demi"
	| "URWGothic-DemiOblique"
	| "URWGothicL-Book"
	| "URWGothicL-BookObli"
	| "URWGothicL-Demi"
	| "URWGothicL-DemiObli"
	| "URWPalladioL-Bold"
	| "URWPalladioL-BoldItal"
	| "URWPalladioL-Ital"
	| "URWPalladioL-Roma"
	| "Verdana"
	| "Verdana-Bold"
	| "Verdana-BoldItalic"
	| "Verdana-Italic"
	| "Waseem"
	| "WaseemLight"
	| "Webdings"
	| "Weibei-SC-Bold"
	| "Weibei-TC-Bold"
	| "Wingdings-Regular"
	| "Wingdings2"
	| "Wingdings3"
	| "Yomogi-Regular"
	| "YuGo-Bold"
	| "YuGo-Medium"
	| "YuMin-Demibold"
	| "YuMin-Medium"
	| "YuMin_36pKn-Demibold"
	| "YuMin_36pKn-Medium"
	| "YujiBoku-Regular"
	| "YujiMai-Regular"
	| "YujiSyuku-Regular"
	| "YuppySC-Regular"
	| "YuppyTC-Regular"
	| "YuseiMagic-Regular"
	| "Z003-MediumItalic"
	| "ZapfDingbatsITC"
	| "Zapfino"
	| "ZenAntique-Regular"
	| "ZenAntiqueSoft-Regular"
	| "ZenKakuGothicAntique-Black"
	| "ZenKakuGothicAntique-Bold"
	| "ZenKakuGothicAntique-Light"
	| "ZenKakuGothicAntique-Medium"
	| "ZenKakuGothicAntique-Regular"
	| "ZenKakuGothicNew-Black"
	| "ZenKakuGothicNew-Bold"
	| "ZenKakuGothicNew-Light"
	| "ZenKakuGothicNew-Medium"
	| "ZenKakuGothicNew-Regular"
	| "ZenKurenaido-Regular"
	| "ZenMaruGothic-Black"
	| "ZenMaruGothic-Bold"
	| "ZenMaruGothic-Light"
	| "ZenMaruGothic-Medium"
	| "ZenMaruGothic-Regular"
	| "ZenOldMincho-Black"
	| "ZenOldMincho-Bold"
	| "ZenOldMincho-Medium"
	| "ZenOldMincho-Regular"
	| "ZenOldMincho-SemiBold"
export type Range = `${number}-${number}` | `${number}-` | `-${number}`

export interface ImgixURLParams {
	/**
	 * Aspect ratio
	 *
	 * Specifies an aspect ratio to maintain when resizing and cropping the image
	 *
	 * @see https://docs.imgix.com/apis/url/size/ar
	 */
	ar?: Ratio
	/**
	 * Automatic
	 *
	 * Applies automatic enhancements to images.
	 *
	 * @see https://docs.imgix.com/apis/url/auto
	 */
	auto?: ("enhance" | "format" | "redeye" | "compress" | "true")[]
	/**
	 * Background removal fallback
	 *
	 * Overrides default fallback behavior for bg-remove failures.
	 *
	 * @defaultValue `true`
	 * @see https://docs.imgix.com/apis/rendering/background/bg-remove
	 */
	bgRemoveFallback?: boolean
	/**
	 * Background removal
	 *
	 * Removes background from image.
	 *
	 * Aliases: `backgroundRemove`
	 *
	 * @defaultValue `false`
	 * @see https://docs.imgix.com/apis/rendering/background/bg-remove
	 */
	bgRemove?: boolean
	/**
	 * Background removal
	 *
	 * Removes background from image.
	 *
	 * Alias for: `bgRemove`
	 *
	 * @defaultValue `false`
	 * @see https://docs.imgix.com/apis/rendering/background/bg-remove
	 */
	backgroundRemove?: boolean
	/**
	 * Background removal fallback
	 *
	 * Overrides default fallback behavior for bg-replace failures.
	 *
	 * @defaultValue `true`
	 * @see https://docs.imgix.com/apis/rendering/background/bg-replace
	 */
	bgReplaceFallback?: boolean
	/**
	 * Background replacement negative prompt
	 *
	 * Provides a negative text suggestion for background replacement.
	 *
	 * Aliases: `backgroundReplaceNegativePrompt`
	 *
	 * @defaultValue `false`
	 * @see https://docs.imgix.com/apis/rendering/background/bg-replace-neg-prompt
	 */
	bgReplaceNegPrompt?: string
	/**
	 * Background replacement negative prompt
	 *
	 * Provides a negative text suggestion for background replacement.
	 *
	 * Alias for: `bgReplaceNegPrompt`
	 *
	 * @defaultValue `false`
	 * @see https://docs.imgix.com/apis/rendering/background/bg-replace-neg-prompt
	 */
	backgroundReplaceNegativePrompt?: string
	/**
	 * Background replacement
	 *
	 * Replaces background from image using a string based prompt.
	 *
	 * Aliases: `backgroundReplace`
	 *
	 * @defaultValue `false`
	 * @see https://docs.imgix.com/apis/rendering/background/bg-replace
	 */
	bgReplace?: string
	/**
	 * Background replacement
	 *
	 * Replaces background from image using a string based prompt.
	 *
	 * Alias for: `bgReplace`
	 *
	 * @defaultValue `false`
	 * @see https://docs.imgix.com/apis/rendering/background/bg-replace
	 */
	backgroundReplace?: string
	/**
	 * Background color
	 *
	 * Colors the background of padded and partially-transparent images.
	 *
	 * @defaultValue `"fff"`
	 * @see https://docs.imgix.com/apis/url/bg
	 */
	bg?: string | ColorKeyword
	/**
	 * Blend align
	 *
	 * Changes the blend alignment relative to the parent image.
	 *
	 * Aliases: `blendalign`, `ba`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-align
	 */
	blendAlign?: ("top" | "bottom" | "middle" | "left" | "right" | "center")[]
	/**
	 * Blend align
	 *
	 * Changes the blend alignment relative to the parent image.
	 *
	 * Alias for: `blendAlign`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-align
	 */
	blendalign?: ("top" | "bottom" | "middle" | "left" | "right" | "center")[]
	/**
	 * Blend align
	 *
	 * Changes the blend alignment relative to the parent image.
	 *
	 * Alias for: `blendAlign`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-align
	 */
	ba?: ("top" | "bottom" | "middle" | "left" | "right" | "center")[]
	/**
	 * Blend alpha
	 *
	 * Changes the alpha of the blend image.
	 *
	 * Aliases: `blendalpha`, `balph`
	 *
	 * @defaultValue `100`
	 * @see https://docs.imgix.com/apis/url/blending/blend-alpha
	 */
	blendAlpha?: number
	/**
	 * Blend alpha
	 *
	 * Changes the alpha of the blend image.
	 *
	 * Alias for: `blendAlpha`
	 *
	 * @defaultValue `100`
	 * @see https://docs.imgix.com/apis/url/blending/blend-alpha
	 */
	blendalpha?: number
	/**
	 * Blend alpha
	 *
	 * Changes the alpha of the blend image.
	 *
	 * Alias for: `blendAlpha`
	 *
	 * @defaultValue `100`
	 * @see https://docs.imgix.com/apis/url/blending/blend-alpha
	 */
	balph?: number
	/**
	 * Blend color
	 *
	 * Specifies a color to use when applying the blend.
	 *
	 * Aliases: `blendcolor`, `blendClr`, `blendclr`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-color
	 */
	blendColor?: string | ColorKeyword
	/**
	 * Blend color
	 *
	 * Specifies a color to use when applying the blend.
	 *
	 * Alias for: `blendColor`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-color
	 */
	blendcolor?: string | ColorKeyword
	/**
	 * Blend color
	 *
	 * Specifies a color to use when applying the blend.
	 *
	 * Alias for: `blendColor`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-color
	 */
	blendClr?: string | ColorKeyword
	/**
	 * Blend color
	 *
	 * Specifies a color to use when applying the blend.
	 *
	 * Alias for: `blendColor`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-color
	 */
	blendclr?: string | ColorKeyword
	/**
	 * Blend crop
	 *
	 * Specifies the type of crop for blend images.
	 *
	 * Aliases: `blendcrop`, `bc`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-crop
	 */
	blendCrop?: ("top" | "bottom" | "left" | "right" | "faces")[]
	/**
	 * Blend crop
	 *
	 * Specifies the type of crop for blend images.
	 *
	 * Alias for: `blendCrop`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-crop
	 */
	blendcrop?: ("top" | "bottom" | "left" | "right" | "faces")[]
	/**
	 * Blend crop
	 *
	 * Specifies the type of crop for blend images.
	 *
	 * Alias for: `blendCrop`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-crop
	 */
	bc?: ("top" | "bottom" | "left" | "right" | "faces")[]
	/**
	 * Blend fit
	 *
	 * Specifies the fit mode for blend images.
	 *
	 * Aliases: `blendfit`, `bf`
	 *
	 * @defaultValue `"clip"`
	 * @see https://docs.imgix.com/apis/url/blending/blend-fit
	 */
	blendFit?: "clamp" | "clip" | "crop" | "scale" | "max"
	/**
	 * Blend fit
	 *
	 * Specifies the fit mode for blend images.
	 *
	 * Alias for: `blendFit`
	 *
	 * @defaultValue `"clip"`
	 * @see https://docs.imgix.com/apis/url/blending/blend-fit
	 */
	blendfit?: "clamp" | "clip" | "crop" | "scale" | "max"
	/**
	 * Blend fit
	 *
	 * Specifies the fit mode for blend images.
	 *
	 * Alias for: `blendFit`
	 *
	 * @defaultValue `"clip"`
	 * @see https://docs.imgix.com/apis/url/blending/blend-fit
	 */
	bf?: "clamp" | "clip" | "crop" | "scale" | "max"
	/**
	 * Blend height
	 *
	 * Adjusts the height of the blend image.
	 *
	 * Aliases: `blendh`, `bh`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-h
	 */
	blendH?: number
	/**
	 * Blend height
	 *
	 * Adjusts the height of the blend image.
	 *
	 * Alias for: `blendH`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-h
	 */
	blendh?: number
	/**
	 * Blend height
	 *
	 * Adjusts the height of the blend image.
	 *
	 * Alias for: `blendH`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-h
	 */
	bh?: number
	/**
	 * Blend mode
	 *
	 * Sets the blend mode for a blend image.
	 *
	 * Aliases: `blendmode`, `bm`
	 *
	 * @defaultValue `"overlay"`
	 * @see https://docs.imgix.com/apis/url/blending/blend-mode
	 */
	blendMode?:
		| "color"
		| "burn"
		| "dodge"
		| "darken"
		| "difference"
		| "exclusion"
		| "hardlight"
		| "hue"
		| "lighten"
		| "luminosity"
		| "multiply"
		| "overlay"
		| "saturation"
		| "screen"
		| "softlight"
		| "normal"
	/**
	 * Blend mode
	 *
	 * Sets the blend mode for a blend image.
	 *
	 * Alias for: `blendMode`
	 *
	 * @defaultValue `"overlay"`
	 * @see https://docs.imgix.com/apis/url/blending/blend-mode
	 */
	blendmode?:
		| "color"
		| "burn"
		| "dodge"
		| "darken"
		| "difference"
		| "exclusion"
		| "hardlight"
		| "hue"
		| "lighten"
		| "luminosity"
		| "multiply"
		| "overlay"
		| "saturation"
		| "screen"
		| "softlight"
		| "normal"
	/**
	 * Blend mode
	 *
	 * Sets the blend mode for a blend image.
	 *
	 * Alias for: `blendMode`
	 *
	 * @defaultValue `"overlay"`
	 * @see https://docs.imgix.com/apis/url/blending/blend-mode
	 */
	bm?:
		| "color"
		| "burn"
		| "dodge"
		| "darken"
		| "difference"
		| "exclusion"
		| "hardlight"
		| "hue"
		| "lighten"
		| "luminosity"
		| "multiply"
		| "overlay"
		| "saturation"
		| "screen"
		| "softlight"
		| "normal"
	/**
	 * Blend padding
	 *
	 * Applies padding to the blend image.
	 *
	 * Aliases: `blendpad`, `bp`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/blending/blend-pad
	 */
	blendPad?: number
	/**
	 * Blend padding
	 *
	 * Applies padding to the blend image.
	 *
	 * Alias for: `blendPad`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/blending/blend-pad
	 */
	blendpad?: number
	/**
	 * Blend padding
	 *
	 * Applies padding to the blend image.
	 *
	 * Alias for: `blendPad`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/blending/blend-pad
	 */
	bp?: number
	/**
	 * Blend size
	 *
	 * Adjusts the size of the blend image.
	 *
	 * Aliases: `blendsize`, `bs`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-size
	 */
	blendSize?: "inherit"
	/**
	 * Blend size
	 *
	 * Adjusts the size of the blend image.
	 *
	 * Alias for: `blendSize`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-size
	 */
	blendsize?: "inherit"
	/**
	 * Blend size
	 *
	 * Adjusts the size of the blend image.
	 *
	 * Alias for: `blendSize`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-size
	 */
	bs?: "inherit"
	/**
	 * Blend width
	 *
	 * Adjusts the width of the blend image.
	 *
	 * Aliases: `blendw`, `bw`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-w
	 */
	blendW?: number
	/**
	 * Blend width
	 *
	 * Adjusts the width of the blend image.
	 *
	 * Alias for: `blendW`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-w
	 */
	blendw?: number
	/**
	 * Blend width
	 *
	 * Adjusts the width of the blend image.
	 *
	 * Alias for: `blendW`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend-w
	 */
	bw?: number
	/**
	 * Blend x position
	 *
	 * Adjusts the x-offset of the blend image relative to its parent.
	 *
	 * Aliases: `blendx`, `bx`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/blending/blend-x
	 */
	blendX?: number
	/**
	 * Blend x position
	 *
	 * Adjusts the x-offset of the blend image relative to its parent.
	 *
	 * Alias for: `blendX`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/blending/blend-x
	 */
	blendx?: number
	/**
	 * Blend x position
	 *
	 * Adjusts the x-offset of the blend image relative to its parent.
	 *
	 * Alias for: `blendX`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/blending/blend-x
	 */
	bx?: number
	/**
	 * Blend y position
	 *
	 * Adjusts the y-offset of the blend image relative to its parent.
	 *
	 * Aliases: `blendy`, `by`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/blending/blend-y
	 */
	blendY?: number
	/**
	 * Blend y position
	 *
	 * Adjusts the y-offset of the blend image relative to its parent.
	 *
	 * Alias for: `blendY`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/blending/blend-y
	 */
	blendy?: number
	/**
	 * Blend y position
	 *
	 * Adjusts the y-offset of the blend image relative to its parent.
	 *
	 * Alias for: `blendY`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/blending/blend-y
	 */
	by?: number
	/**
	 * Blend
	 *
	 * Specifies the location of the blend image.
	 *
	 * Aliases: `b`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend
	 */
	blend?: string | ColorKeyword
	/**
	 * Blend
	 *
	 * Specifies the location of the blend image.
	 *
	 * Alias for: `blend`
	 *
	 * @see https://docs.imgix.com/apis/url/blending/blend
	 */
	b?: string | ColorKeyword
	/**
	 * Gaussian blur
	 *
	 * Applies a gaussian blur to an image.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/stylize/blur
	 */
	blur?: number
	/**
	 * Border bottom
	 *
	 * Sets bottom border of an image.
	 *
	 * @see https://docs.imgix.com/apis/url/border-and-padding/border-bottom
	 */
	borderBottom?: number
	/**
	 * Border left
	 *
	 * Sets left border of an image.
	 *
	 * @see https://docs.imgix.com/apis/url/border-and-padding/border-left
	 */
	borderLeft?: number
	/**
	 * Inner border radius
	 *
	 * Sets the inner radius of the image's border in pixels.
	 *
	 * @see https://docs.imgix.com/apis/url/border-and-padding/border-radius-inner
	 */
	borderRadiusInner?: number | [number, number, number, number]
	/**
	 * Outer border radius
	 *
	 * Sets the outer radius of the image's border in pixels.
	 *
	 * @see https://docs.imgix.com/apis/url/border-and-padding/border-radius
	 */
	borderRadius?: number | [number, number, number, number]
	/**
	 * Border right
	 *
	 * Sets right border of an image.
	 *
	 * @see https://docs.imgix.com/apis/url/border-and-padding/border-right
	 */
	borderRight?: number
	/**
	 * Border top
	 *
	 * Sets top border of an image.
	 *
	 * @see https://docs.imgix.com/apis/url/border-and-padding/border-top
	 */
	borderTop?: number
	/**
	 * Border size & color
	 *
	 * Applies a border to an image.
	 *
	 * @see https://docs.imgix.com/apis/url/border-and-padding/border
	 */
	border?: [number, string | ColorKeyword]
	/**
	 * Brightness
	 *
	 * Adjusts the brightness of the source image.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/adjustment/bri
	 */
	bri?: number
	/**
	 * Client hints
	 *
	 * Sets one or more Client-Hints headers
	 *
	 * @see https://docs.imgix.com/apis/url/format/ch
	 */
	ch?: ("width" | "dpr" | "save-data")[]
	/**
	 * Chroma subsampling
	 *
	 * Specifies the output chroma subsampling rate.
	 *
	 * @defaultValue `420`
	 * @see https://docs.imgix.com/apis/url/format/chromasub
	 */
	chromasub?: 444 | 422 | 420
	/**
	 * Color quantization
	 *
	 * Limits the number of unique colors in an image.
	 *
	 * @see https://docs.imgix.com/apis/url/format/colorquant
	 */
	colorquant?: number
	/**
	 * Palette color count
	 *
	 * Specifies how many colors to include in a palette-extraction response.
	 *
	 * @defaultValue `6`
	 * @see https://docs.imgix.com/apis/url/color-palette/colors
	 */
	colors?: number
	/**
	 * Contrast
	 *
	 * Adjusts the contrast of the source image.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/adjustment/con
	 */
	con?: number
	/**
	 * Mask corner radius
	 *
	 * Specifies the radius value for a rounded corner mask.
	 *
	 * @see https://docs.imgix.com/apis/url/mask/corner-radius
	 */
	cornerRadius?: number | [number, number, number, number]
	/**
	 * Crop mode
	 *
	 * Specifies how to crop an image.
	 *
	 * @see https://docs.imgix.com/apis/url/size/crop
	 */
	crop?: ("top" | "bottom" | "left" | "right" | "faces" | "entropy" | "edges" | "focalpoint")[]
	/**
	 * Color space
	 *
	 * Specifies the color space of the output image.
	 *
	 * @see https://docs.imgix.com/apis/url/format/cs
	 */
	cs?: "origin" | "srgb" | "adobergb1998" | "tinysrgb" | "strip"
	/**
	 * Download
	 *
	 * Forces a URL to use send-file in its response.
	 *
	 * @see https://docs.imgix.com/apis/url/format/dl
	 */
	dl?: string
	/**
	 * Dots per inch
	 *
	 * Sets the DPI value in the EXIF header.
	 *
	 * @see https://docs.imgix.com/apis/url/format/dpi
	 */
	dpi?: number
	/**
	 * Device pixel ratio
	 *
	 * Adjusts the device-pixel ratio of the output image.
	 *
	 * @defaultValue `1`
	 * @see https://docs.imgix.com/apis/url/dpr
	 */
	dpr?: number
	/**
	 * Duotone alpha
	 *
	 * Changes the alpha of the duotone effect atop the source image.
	 *
	 * @defaultValue `100`
	 * @see https://docs.imgix.com/apis/url/stylize/duotone-alpha
	 */
	duotoneAlpha?: number
	/**
	 * Duotone
	 *
	 * Applies a duotone effect to the source image.
	 *
	 * @see https://docs.imgix.com/apis/url/stylize/duotone
	 */
	duotone?: [string | ColorKeyword, string | ColorKeyword]
	/**
	 * Exposure
	 *
	 * Adjusts the exposure of the output image.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/adjustment/exp
	 */
	exp?: number
	/**
	 * URL expiration timestamp
	 *
	 * A Unix timestamp specifying a UTC time. Requests made to this URL after that time will output a
	 * 404 status code.
	 *
	 * @see https://docs.imgix.com/apis/url/expires
	 */
	expires?: number
	/**
	 * Face index
	 *
	 * Selects a face to crop to.
	 *
	 * @see https://docs.imgix.com/apis/url/face-detection/faceindex
	 */
	faceindex?: number
	/**
	 * Face padding
	 *
	 * Adjusts padding around a selected face.
	 *
	 * @defaultValue `1`
	 * @see https://docs.imgix.com/apis/url/face-detection/facepad
	 */
	facepad?: number
	/**
	 * Json face data
	 *
	 * Specifies that face data should be included in output when combined with `fm=json`.
	 *
	 * @see https://docs.imgix.com/apis/url/face-detection/faces
	 */
	faces?: 1
	/**
	 * Fill color
	 *
	 * Sets the fill color for images with additional space created by the fit setting
	 *
	 * Aliases: `fillcolor`
	 *
	 * @defaultValue `"fff"`
	 * @see https://docs.imgix.com/apis/url/fill/fill-color
	 */
	fillColor?: string | ColorKeyword
	/**
	 * Fill color
	 *
	 * Sets the fill color for images with additional space created by the fit setting
	 *
	 * Alias for: `fillColor`
	 *
	 * @defaultValue `"fff"`
	 * @see https://docs.imgix.com/apis/url/fill/fill-color
	 */
	fillcolor?: string | ColorKeyword
	/**
	 * Fill generative fallback
	 *
	 * Sets the fallback behavior for generative fill.
	 *
	 * Aliases: `fillGenerativeFallback`
	 *
	 * @defaultValue `true`
	 * @see https://docs.imgix.com/apis/url/fill/fill-gen-fallback
	 */
	fillGenFallback?: boolean
	/**
	 * Fill generative fallback
	 *
	 * Sets the fallback behavior for generative fill.
	 *
	 * Alias for: `fillGenFallback`
	 *
	 * @defaultValue `true`
	 * @see https://docs.imgix.com/apis/url/fill/fill-gen-fallback
	 */
	fillGenerativeFallback?: boolean
	/**
	 * Fill generative negative prompt
	 *
	 * Provides a negative text suggestion to the generative fill parameter. Used to reduce the
	 * probability of a subject, detail, or object appearing in generative output.
	 *
	 * Aliases: `fillGenerativeNegativePrompt`
	 *
	 * @see https://docs.imgix.com/apis/url/fill/fill-gen-neg-prompt
	 */
	fillGenNegPrompt?: string
	/**
	 * Fill generative negative prompt
	 *
	 * Provides a negative text suggestion to the generative fill parameter. Used to reduce the
	 * probability of a subject, detail, or object appearing in generative output.
	 *
	 * Alias for: `fillGenNegPrompt`
	 *
	 * @see https://docs.imgix.com/apis/url/fill/fill-gen-neg-prompt
	 */
	fillGenerativeNegativePrompt?: string
	/**
	 * Fill generative position
	 *
	 * Sets the position of the Origin Image in relation to the generative fill.
	 *
	 * Aliases: `fillGenerativePosition`
	 *
	 * @defaultValue `"center,middle"`
	 * @see https://docs.imgix.com/apis/url/fill/fill-gen-pos
	 */
	fillGenPos?: ("top" | "bottom" | "middle" | "left" | "right" | "center")[]
	/**
	 * Fill generative position
	 *
	 * Sets the position of the Origin Image in relation to the generative fill.
	 *
	 * Alias for: `fillGenPos`
	 *
	 * @defaultValue `"center,middle"`
	 * @see https://docs.imgix.com/apis/url/fill/fill-gen-pos
	 */
	fillGenerativePosition?: ("top" | "bottom" | "middle" | "left" | "right" | "center")[]
	/**
	 * Fill generative prompt
	 *
	 * Provides a text suggestion to the generative fill parameter.
	 *
	 * Aliases: `fillGenerativePrompt`
	 *
	 * @see https://docs.imgix.com/apis/url/fill/fill-gen-prompt
	 */
	fillGenPrompt?: string
	/**
	 * Fill generative prompt
	 *
	 * Provides a text suggestion to the generative fill parameter.
	 *
	 * Alias for: `fillGenPrompt`
	 *
	 * @see https://docs.imgix.com/apis/url/fill/fill-gen-prompt
	 */
	fillGenerativePrompt?: string
	/**
	 * Fill generative seed
	 *
	 * Sets the generative seed value. Used to generate similar outputs from different prompts.
	 *
	 * Aliases: `fillGenerativeSeed`
	 *
	 * @see https://docs.imgix.com/apis/url/fill/fill-gen-seed
	 */
	fillGenSeed?: number
	/**
	 * Fill generative seed
	 *
	 * Sets the generative seed value. Used to generate similar outputs from different prompts.
	 *
	 * Alias for: `fillGenSeed`
	 *
	 * @see https://docs.imgix.com/apis/url/fill/fill-gen-seed
	 */
	fillGenerativeSeed?: number
	/**
	 * Fill gradient color space
	 *
	 * Defines the color space as linear, sRGB, Oklab, HSL, or LCH for gradient color interpolation
	 *
	 * @defaultValue `"srgb"`
	 * @see https://docs.imgix.com/apis/url/fill/fill-gradient-cs
	 */
	fillGradientCs?: "linear" | "srgb" | "oklab" | "hsl" | "lch"
	/**
	 * Fill gradient linear direction
	 *
	 * The fill-gradient-linear-direction specifies the gradient's direction, flowing towards the
	 * bottom, top, right, or left
	 *
	 * @defaultValue `"top,bottom"`
	 * @see https://docs.imgix.com/apis/url/fill/fill-gradient-linear-direction
	 */
	fillGradientLinearDirection?: ("top" | "bottom" | "left" | "right")[]
	/**
	 * Fill gradient linear
	 *
	 * Blends a gradient between two colors, {color1} and {color2}, along a straight path
	 *
	 * @see https://docs.imgix.com/apis/url/fill/fill-gradient-linear
	 */
	fillGradientLinear?: [string | ColorKeyword, string | ColorKeyword]
	/**
	 * Fill gradient radial radius
	 *
	 * Parameter defines the radial gradient's radius as pixels or a percentage (0.0-1.0) of the
	 * image's smallest dimension
	 *
	 * @defaultValue `"0.25,0.5"`
	 * @see https://docs.imgix.com/apis/url/fill/fill-gradient-radial-radius
	 */
	fillGradientRadialRadius?: [number, number]
	/**
	 * Fill gradient radial x
	 *
	 * Specifies the location of the radial gradient's center along the x-axis, using either a pixel
	 * value or a floating point percentage (ranging from 0.0 to 1.0) of the image's width
	 *
	 * @defaultValue `0.5`
	 * @see https://docs.imgix.com/apis/url/fill/fill-gradient-radial-x
	 */
	fillGradientRadialX?: number
	/**
	 * Fill gradient radial y
	 *
	 * Parameter sets the radial gradient's center on the y-axis, using pixels or a 0.0 to 1.0
	 * percentage of the image's height
	 *
	 * @defaultValue `0.5`
	 * @see https://docs.imgix.com/apis/url/fill/fill-gradient-radial-y
	 */
	fillGradientRadialY?: number
	/**
	 * Fill gradient radial
	 *
	 * The fill-gradient-radial parameter creates a circular gradient transitioning from a central
	 * color (Color1) to an outer color (Color2)
	 *
	 * @see https://docs.imgix.com/apis/url/fill/fill-gradient-radial
	 */
	fillGradientRadial?: [string | ColorKeyword, string | ColorKeyword]
	/**
	 * Fill gradient type
	 *
	 * Specifies if a gradient is radial (circular) or linear (straight)
	 *
	 * @defaultValue `"linear"`
	 * @see https://docs.imgix.com/apis/url/fill/fill-gradient-type
	 */
	fillGradientType?: "linear" | "radial"
	/**
	 * Fill mode
	 *
	 * Determines how to fill in additional space created by the fit setting
	 *
	 * @see https://docs.imgix.com/apis/url/fill/fill
	 */
	fill?: "solid" | "blur" | "gen" | "generative" | "gradient"
	/**
	 * Resize fit mode
	 *
	 * Specifies how to map the source image to the output image dimensions.
	 *
	 * Aliases: `f`
	 *
	 * @defaultValue `"clip"`
	 * @see https://docs.imgix.com/apis/url/size/fit
	 */
	fit?: "clamp" | "clip" | "crop" | "facearea" | "fill" | "fillmax" | "max" | "min" | "scale"
	/**
	 * Resize fit mode
	 *
	 * Specifies how to map the source image to the output image dimensions.
	 *
	 * Alias for: `fit`
	 *
	 * @defaultValue `"clip"`
	 * @see https://docs.imgix.com/apis/url/size/fit
	 */
	f?: "clamp" | "clip" | "crop" | "facearea" | "fill" | "fillmax" | "max" | "min" | "scale"
	/**
	 * Flip axis
	 *
	 * Flips an image on a specified axis.
	 *
	 * @see https://docs.imgix.com/apis/url/rotation/flip
	 */
	flip?: "h" | "v" | "hv"
	/**
	 * Output format
	 *
	 * Changes the format of the output image.
	 *
	 * @see https://docs.imgix.com/apis/url/format/fm
	 */
	fm?:
		| "gif"
		| "jpg"
		| "jp2"
		| "json"
		| "jxr"
		| "pjpg"
		| "mp4"
		| "png"
		| "png8"
		| "png32"
		| "webp"
		| "webm"
		| "blurhash"
		| "avif"
	/**
	 * Focal point debug
	 *
	 * Displays crosshairs identifying the location of the set focal point
	 *
	 * @defaultValue `false`
	 * @see https://docs.imgix.com/apis/url/focalpoint-crop/fp-debug
	 */
	fpDebug?: boolean
	/**
	 * Focal point x position
	 *
	 * Sets the relative horizontal value for the focal point of an image
	 *
	 * @see https://docs.imgix.com/apis/url/focalpoint-crop/fp-x
	 */
	fpX?: number
	/**
	 * Focal point y position
	 *
	 * Sets the relative vertical value for the focal point of an image
	 *
	 * @see https://docs.imgix.com/apis/url/focalpoint-crop/fp-y
	 */
	fpY?: number
	/**
	 * Focal point zoom
	 *
	 * Sets the relative zoom value for the focal point of an image
	 *
	 * @see https://docs.imgix.com/apis/url/focalpoint-crop/fp-z
	 */
	fpZ?: number
	/**
	 * Frames per second
	 *
	 * Specifies the framerate of the generated image.
	 */
	fps?: number
	/**
	 * Frame selection
	 *
	 * Specifies the frame of an animated image to use.
	 */
	frame?: number | Range
	/**
	 * Gamma
	 *
	 * Adjusts the gamma of the source image.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/adjustment/gam
	 */
	gam?: number
	/**
	 * Animated gif quality
	 *
	 * Specifies the quality of the animated gif. The higher the value, the better more compression is
	 * applied.
	 *
	 * Aliases: `gifq`
	 */
	gifQ?: number
	/**
	 * Animated gif quality
	 *
	 * Specifies the quality of the animated gif. The higher the value, the better more compression is
	 * applied.
	 *
	 * Alias for: `gifQ`
	 */
	gifq?: number
	/**
	 * Grid colors
	 *
	 * Sets grid colors for the transparency checkerboard grid.
	 */
	gridColors?: [string | ColorKeyword, string | ColorKeyword]
	/**
	 * Grid size
	 *
	 * Sets grid size for the transparency checkerboard grid.
	 */
	gridSize?: number
	/**
	 * Image height
	 *
	 * Adjusts the height of the output image.
	 *
	 * Aliases: `height`
	 *
	 * @see https://docs.imgix.com/apis/url/size/h
	 */
	h?: number
	/**
	 * Image height
	 *
	 * Adjusts the height of the output image.
	 *
	 * Alias for: `h`
	 *
	 * @see https://docs.imgix.com/apis/url/size/h
	 */
	height?: number
	/**
	 * Highlight
	 *
	 * Adjusts the highlights of the source image.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/adjustment/high
	 */
	high?: number
	/**
	 * Halftone
	 *
	 * Applies a half-tone effect to the source image.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/stylize/htn
	 */
	htn?: number
	/**
	 * Hue shift
	 *
	 * Adjusts the hue of the source image.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/adjustment/hue
	 */
	hue?: number
	/**
	 * Frame interval
	 *
	 * Displays every Nth frame starting with the first frame.
	 */
	interval?: number
	/**
	 * Invert
	 *
	 * Inverts the colors on the source image.
	 *
	 * Aliases: `inv`
	 *
	 * @defaultValue `false`
	 * @see https://docs.imgix.com/apis/url/adjustment/invert
	 */
	invert?: boolean
	/**
	 * Invert
	 *
	 * Inverts the colors on the source image.
	 *
	 * Alias for: `invert`
	 *
	 * @defaultValue `false`
	 * @see https://docs.imgix.com/apis/url/adjustment/invert
	 */
	inv?: boolean
	/**
	 * IPTC Passthrough
	 *
	 * Determine if IPTC data should be passed for JPEG images.
	 */
	iptc?: "allow" | "block"
	/**
	 * Jpg progressive
	 *
	 * Specifies whether or not a jpg/jpeg uses progressive (true) or baseline (false)
	 *
	 * Aliases: `jpegProgressive`
	 *
	 * @defaultValue `true`
	 */
	jpgProgressive?: boolean
	/**
	 * Jpg progressive
	 *
	 * Specifies whether or not a jpg/jpeg uses progressive (true) or baseline (false)
	 *
	 * Alias for: `jpgProgressive`
	 *
	 * @defaultValue `true`
	 */
	jpegProgressive?: boolean
	/**
	 * Animation loop count
	 *
	 * Specifies the number of times an animated image should repeat. A value of 0 means infinite
	 * looping.
	 *
	 * @defaultValue `0`
	 */
	loop?: number
	/**
	 * Lossless compression
	 *
	 * Specifies that the output image should be a lossless variant.
	 *
	 * @defaultValue `false`
	 * @see https://docs.imgix.com/apis/url/format/lossless
	 */
	lossless?: boolean
	/**
	 * Watermark alignment mode
	 *
	 * Changes the watermark alignment relative to the parent image.
	 *
	 * Aliases: `ma`, `markalign`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-align
	 */
	markAlign?: ("top" | "middle" | "bottom" | "left" | "center" | "right")[]
	/**
	 * Watermark alignment mode
	 *
	 * Changes the watermark alignment relative to the parent image.
	 *
	 * Alias for: `markAlign`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-align
	 */
	ma?: ("top" | "middle" | "bottom" | "left" | "center" | "right")[]
	/**
	 * Watermark alignment mode
	 *
	 * Changes the watermark alignment relative to the parent image.
	 *
	 * Alias for: `markAlign`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-align
	 */
	markalign?: ("top" | "middle" | "bottom" | "left" | "center" | "right")[]
	/**
	 * Watermark alpha
	 *
	 * Changes the alpha of the watermark image.
	 *
	 * Aliases: `markalpha`, `malph`
	 *
	 * @defaultValue `100`
	 * @see https://docs.imgix.com/apis/url/watermark/mark-alpha
	 */
	markAlpha?: number
	/**
	 * Watermark alpha
	 *
	 * Changes the alpha of the watermark image.
	 *
	 * Alias for: `markAlpha`
	 *
	 * @defaultValue `100`
	 * @see https://docs.imgix.com/apis/url/watermark/mark-alpha
	 */
	markalpha?: number
	/**
	 * Watermark alpha
	 *
	 * Changes the alpha of the watermark image.
	 *
	 * Alias for: `markAlpha`
	 *
	 * @defaultValue `100`
	 * @see https://docs.imgix.com/apis/url/watermark/mark-alpha
	 */
	malph?: number
	/**
	 * Watermark base url
	 *
	 * Changes base URL of the watermark image.
	 *
	 * Aliases: `mb`, `markbase`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-base
	 */
	markBase?: string
	/**
	 * Watermark base url
	 *
	 * Changes base URL of the watermark image.
	 *
	 * Alias for: `markBase`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-base
	 */
	mb?: string
	/**
	 * Watermark base url
	 *
	 * Changes base URL of the watermark image.
	 *
	 * Alias for: `markBase`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-base
	 */
	markbase?: string
	/**
	 * Watermark fit mode
	 *
	 * Specifies the fit mode for watermark images.
	 *
	 * Aliases: `mf`, `markfit`
	 *
	 * @defaultValue `"clip"`
	 * @see https://docs.imgix.com/apis/url/watermark/mark-fit
	 */
	markFit?: "clip" | "crop" | "fill" | "max" | "scale"
	/**
	 * Watermark fit mode
	 *
	 * Specifies the fit mode for watermark images.
	 *
	 * Alias for: `markFit`
	 *
	 * @defaultValue `"clip"`
	 * @see https://docs.imgix.com/apis/url/watermark/mark-fit
	 */
	mf?: "clip" | "crop" | "fill" | "max" | "scale"
	/**
	 * Watermark fit mode
	 *
	 * Specifies the fit mode for watermark images.
	 *
	 * Alias for: `markFit`
	 *
	 * @defaultValue `"clip"`
	 * @see https://docs.imgix.com/apis/url/watermark/mark-fit
	 */
	markfit?: "clip" | "crop" | "fill" | "max" | "scale"
	/**
	 * Watermark height
	 *
	 * Adjusts the height of the watermark image.
	 *
	 * Aliases: `mh`, `markh`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-h
	 */
	markH?: number
	/**
	 * Watermark height
	 *
	 * Adjusts the height of the watermark image.
	 *
	 * Alias for: `markH`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-h
	 */
	mh?: number
	/**
	 * Watermark height
	 *
	 * Adjusts the height of the watermark image.
	 *
	 * Alias for: `markH`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-h
	 */
	markh?: number
	/**
	 * Watermark padding
	 *
	 * Applies padding to the watermark image.
	 *
	 * Aliases: `mp`, `markpad`
	 *
	 * @defaultValue `5`
	 * @see https://docs.imgix.com/apis/url/watermark/mark-pad
	 */
	markPad?: number
	/**
	 * Watermark padding
	 *
	 * Applies padding to the watermark image.
	 *
	 * Alias for: `markPad`
	 *
	 * @defaultValue `5`
	 * @see https://docs.imgix.com/apis/url/watermark/mark-pad
	 */
	mp?: number
	/**
	 * Watermark padding
	 *
	 * Applies padding to the watermark image.
	 *
	 * Alias for: `markPad`
	 *
	 * @defaultValue `5`
	 * @see https://docs.imgix.com/apis/url/watermark/mark-pad
	 */
	markpad?: number
	/**
	 * Watermark rotation
	 *
	 * Rotates a watermark or tiled watermarks by a specified number of degrees.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/watermark/mark-rot
	 */
	markRot?: number
	/**
	 * Watermark scale
	 *
	 * Adjusts the scale of the watermark image.
	 *
	 * Aliases: `ms`, `markscale`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-scale
	 */
	markScale?: number
	/**
	 * Watermark scale
	 *
	 * Adjusts the scale of the watermark image.
	 *
	 * Alias for: `markScale`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-scale
	 */
	ms?: number
	/**
	 * Watermark scale
	 *
	 * Adjusts the scale of the watermark image.
	 *
	 * Alias for: `markScale`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-scale
	 */
	markscale?: number
	/**
	 * Watermark tile
	 *
	 * Adds tiled watermark.
	 *
	 * Aliases: `mtile`, `marktile`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-tile
	 */
	markTile?: "grid"
	/**
	 * Watermark tile
	 *
	 * Adds tiled watermark.
	 *
	 * Alias for: `markTile`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-tile
	 */
	mtile?: "grid"
	/**
	 * Watermark tile
	 *
	 * Adds tiled watermark.
	 *
	 * Alias for: `markTile`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-tile
	 */
	marktile?: "grid"
	/**
	 * Watermark width
	 *
	 * Adjusts the width of the watermark image.
	 *
	 * Aliases: `mw`, `markw`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-w
	 */
	markW?: number
	/**
	 * Watermark width
	 *
	 * Adjusts the width of the watermark image.
	 *
	 * Alias for: `markW`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-w
	 */
	mw?: number
	/**
	 * Watermark width
	 *
	 * Adjusts the width of the watermark image.
	 *
	 * Alias for: `markW`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-w
	 */
	markw?: number
	/**
	 * Watermark x position
	 *
	 * Adjusts the x-offset of the watermark image relative to its parent.
	 *
	 * Aliases: `mx`, `markx`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-x
	 */
	markX?: number
	/**
	 * Watermark x position
	 *
	 * Adjusts the x-offset of the watermark image relative to its parent.
	 *
	 * Alias for: `markX`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-x
	 */
	mx?: number
	/**
	 * Watermark x position
	 *
	 * Adjusts the x-offset of the watermark image relative to its parent.
	 *
	 * Alias for: `markX`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-x
	 */
	markx?: number
	/**
	 * Watermark y position
	 *
	 * Adjusts the y-offset of the watermark image relative to its parent.
	 *
	 * Aliases: `my`, `marky`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-y
	 */
	markY?: number
	/**
	 * Watermark y position
	 *
	 * Adjusts the y-offset of the watermark image relative to its parent.
	 *
	 * Alias for: `markY`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-y
	 */
	my?: number
	/**
	 * Watermark y position
	 *
	 * Adjusts the y-offset of the watermark image relative to its parent.
	 *
	 * Alias for: `markY`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark-y
	 */
	marky?: number
	/**
	 * Watermark image url
	 *
	 * Specifies the location of the watermark image.
	 *
	 * Aliases: `m`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark
	 */
	mark?: string
	/**
	 * Watermark image url
	 *
	 * Specifies the location of the watermark image.
	 *
	 * Alias for: `mark`
	 *
	 * @see https://docs.imgix.com/apis/url/watermark/mark
	 */
	m?: string
	/**
	 * Mask background color
	 *
	 * Colors the background of the transparent mask area of images
	 *
	 * Aliases: `maskbg`
	 *
	 * @defaultValue `"fff"`
	 * @see https://docs.imgix.com/apis/url/mask/mask-bg
	 */
	maskBg?: string | ColorKeyword
	/**
	 * Mask background color
	 *
	 * Colors the background of the transparent mask area of images
	 *
	 * Alias for: `maskBg`
	 *
	 * @defaultValue `"fff"`
	 * @see https://docs.imgix.com/apis/url/mask/mask-bg
	 */
	maskbg?: string | ColorKeyword
	/**
	 * Mask type
	 *
	 * Defines the type of mask and specifies the URL if that type is selected.
	 *
	 * @see https://docs.imgix.com/apis/url/mask
	 */
	mask?: "ellipse" | "corners" | string
	/**
	 * Maximum height
	 *
	 * Specifies the maximum height of the output image in pixels.
	 *
	 * Aliases: `maxHeight`
	 *
	 * @see https://docs.imgix.com/apis/url/size/max-height
	 */
	maxH?: number
	/**
	 * Maximum height
	 *
	 * Specifies the maximum height of the output image in pixels.
	 *
	 * Alias for: `maxH`
	 *
	 * @see https://docs.imgix.com/apis/url/size/max-height
	 */
	maxHeight?: number
	/**
	 * Maximum width
	 *
	 * Specifies the maximum width of the output image in pixels.
	 *
	 * Aliases: `maxWidth`
	 *
	 * @see https://docs.imgix.com/apis/url/size/max-width
	 */
	maxW?: number
	/**
	 * Maximum width
	 *
	 * Specifies the maximum width of the output image in pixels.
	 *
	 * Alias for: `maxW`
	 *
	 * @see https://docs.imgix.com/apis/url/size/max-width
	 */
	maxWidth?: number
	/**
	 * Minimum height
	 *
	 * Specifies the minimum height of the output image in pixels.
	 *
	 * Aliases: `minHeight`
	 *
	 * @see https://docs.imgix.com/apis/url/size/min-height
	 */
	minH?: number
	/**
	 * Minimum height
	 *
	 * Specifies the minimum height of the output image in pixels.
	 *
	 * Alias for: `minH`
	 *
	 * @see https://docs.imgix.com/apis/url/size/min-height
	 */
	minHeight?: number
	/**
	 * Minimum width
	 *
	 * Specifies the minimum width of the output image in pixels.
	 *
	 * Aliases: `minWidth`
	 *
	 * @see https://docs.imgix.com/apis/url/size/min-width
	 */
	minW?: number
	/**
	 * Minimum width
	 *
	 * Specifies the minimum width of the output image in pixels.
	 *
	 * Alias for: `minW`
	 *
	 * @see https://docs.imgix.com/apis/url/size/min-width
	 */
	minWidth?: number
	/**
	 * Monochrome
	 *
	 * Applies a monochrome effect to the source image.
	 *
	 * Aliases: `mono`
	 *
	 * @see https://docs.imgix.com/apis/url/stylize/monochrome
	 */
	monochrome?: string | ColorKeyword
	/**
	 * Monochrome
	 *
	 * Applies a monochrome effect to the source image.
	 *
	 * Alias for: `monochrome`
	 *
	 * @see https://docs.imgix.com/apis/url/stylize/monochrome
	 */
	mono?: string | ColorKeyword
	/**
	 * Noise reduction bound
	 *
	 * Reduces the noise in an image.
	 *
	 * @defaultValue `20`
	 * @see https://docs.imgix.com/apis/url/noise-reduction/nr
	 */
	nr?: number
	/**
	 * Noise reduction sharpen
	 *
	 * Provides a threshold by which to sharpen an image.
	 *
	 * @defaultValue `20`
	 * @see https://docs.imgix.com/apis/url/noise-reduction/nrs
	 */
	nrs?: number
	/**
	 * Orientation
	 *
	 * Changes the image orientation.
	 *
	 * Aliases: `or`
	 *
	 * @see https://docs.imgix.com/apis/url/rotation/orient
	 */
	orient?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 90 | 180 | 270
	/**
	 * Orientation
	 *
	 * Changes the image orientation.
	 *
	 * Alias for: `orient`
	 *
	 * @see https://docs.imgix.com/apis/url/rotation/orient
	 */
	or?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 90 | 180 | 270
	/**
	 * Padding bottom
	 *
	 * Sets bottom padding of an image.
	 *
	 * @see https://docs.imgix.com/apis/url/border-and-padding/pad-bottom
	 */
	padBottom?: number
	/**
	 * Padding left
	 *
	 * Sets left padding of an image.
	 *
	 * @see https://docs.imgix.com/apis/url/border-and-padding/pad-left
	 */
	padLeft?: number
	/**
	 * Padding right
	 *
	 * Sets right padding of an image.
	 *
	 * @see https://docs.imgix.com/apis/url/border-and-padding/pad-right
	 */
	padRight?: number
	/**
	 * Padding top
	 *
	 * Sets top padding of an image.
	 *
	 * @see https://docs.imgix.com/apis/url/border-and-padding/pad-top
	 */
	padTop?: number
	/**
	 * Padding
	 *
	 * Pads an image.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/border-and-padding/pad
	 */
	pad?: number
	/**
	 * Pdf page number
	 *
	 * Selects a page from a PDF for display.
	 *
	 * @defaultValue `1`
	 * @see https://docs.imgix.com/apis/url/pdf/page
	 */
	page?: number
	/**
	 * Color palette extraction
	 *
	 * Specifies an output format for palette-extraction.
	 *
	 * @see https://docs.imgix.com/apis/url/color-palette/palette
	 */
	palette?: "css" | "json"
	/**
	 * Pdf annotation
	 *
	 * Enables or disables PDF annotation.
	 *
	 * Aliases: `annotation`
	 *
	 * @defaultValue `true`
	 * @see https://docs.imgix.com/apis/url/pdf/pdf-annotation
	 */
	pdfAnnotation?: boolean
	/**
	 * Pdf annotation
	 *
	 * Enables or disables PDF annotation.
	 *
	 * Alias for: `pdfAnnotation`
	 *
	 * @defaultValue `true`
	 * @see https://docs.imgix.com/apis/url/pdf/pdf-annotation
	 */
	annotation?: boolean
	/**
	 * Css prefix
	 *
	 * Specifies a CSS prefix for all classes in palette-extraction.
	 *
	 * @defaultValue `"image"`
	 * @see https://docs.imgix.com/apis/url/color-palette/prefix
	 */
	prefix?: string
	/**
	 * Pixellate
	 *
	 * Applies a pixelation effect to an image.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/stylize/px
	 */
	px?: number
	/**
	 * Output quality
	 *
	 * Adjusts the quality of an output image.
	 *
	 * @defaultValue `75`
	 * @see https://docs.imgix.com/apis/url/format/q
	 */
	q?: number
	/**
	 * Source rectangle region
	 *
	 * Crops an image to a specified rectangle.
	 *
	 * @see https://docs.imgix.com/apis/url/size/rect
	 */
	rect?: [
		number | "left" | "center" | "right",
		number | "top" | "middle" | "bottom",
		number,
		number,
	]
	/**
	 * Reverse
	 *
	 * Reverses the frame order on the source animation.
	 *
	 * @defaultValue `false`
	 */
	reverse?: boolean
	/**
	 * Rotation
	 *
	 * Rotates an image by a specified number of degrees.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/rotation/rot
	 */
	rot?: number
	/**
	 * Saturation
	 *
	 * Adjusts the saturation of an image.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/adjustment/sat
	 */
	sat?: number
	/**
	 * Sepia tone
	 *
	 * Applies a sepia effect to an image.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/stylize/sepia
	 */
	sepia?: number
	/**
	 * Shadow
	 *
	 * Adjusts the highlights of the source image.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/adjustment/shad
	 */
	shad?: number
	/**
	 * Sharpen
	 *
	 * Adjusts the sharpness of the source image.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/adjustment/sharp
	 */
	sharp?: number
	/**
	 * Frame skip
	 *
	 * Skips every Nth frame starting with the first frame.
	 */
	skip?: number
	/**
	 * Sanitize svg
	 *
	 * Specifies whether to sanitize an SVG.
	 *
	 * @defaultValue `true`
	 */
	svgSanitize?: boolean
	/**
	 * Transparency
	 *
	 * Adds checkerboard behind images which support transparency.
	 *
	 * @see https://docs.imgix.com/apis/url/fill/transparency
	 */
	transparency?: "grid"
	/**
	 * Trim color
	 *
	 * Specifies a trim color on a trim operation.
	 *
	 * Aliases: `trimcolor`
	 *
	 * @see https://docs.imgix.com/apis/url/trim/trim-color
	 */
	trimColor?: string | ColorKeyword
	/**
	 * Trim color
	 *
	 * Specifies a trim color on a trim operation.
	 *
	 * Alias for: `trimColor`
	 *
	 * @see https://docs.imgix.com/apis/url/trim/trim-color
	 */
	trimcolor?: string | ColorKeyword
	/**
	 * Trim mean difference
	 *
	 * Specifies the mean difference on a trim operation.
	 *
	 * Aliases: `trimmd`
	 *
	 * @defaultValue `11`
	 * @see https://docs.imgix.com/apis/url/trim/trim-md
	 */
	trimMd?: number
	/**
	 * Trim mean difference
	 *
	 * Specifies the mean difference on a trim operation.
	 *
	 * Alias for: `trimMd`
	 *
	 * @defaultValue `11`
	 * @see https://docs.imgix.com/apis/url/trim/trim-md
	 */
	trimmd?: number
	/**
	 * Trim padding
	 *
	 * Pads the area of the source image before trimming.
	 *
	 * Aliases: `trimpad`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/trim/trim-pad
	 */
	trimPad?: number
	/**
	 * Trim padding
	 *
	 * Pads the area of the source image before trimming.
	 *
	 * Alias for: `trimPad`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/trim/trim-pad
	 */
	trimpad?: number
	/**
	 * Trim standard deviation
	 *
	 * Specifies the standard deviation on a trim operation.
	 *
	 * Aliases: `trimsd`
	 *
	 * @defaultValue `10`
	 * @see https://docs.imgix.com/apis/url/trim/trim-sd
	 */
	trimSd?: number
	/**
	 * Trim standard deviation
	 *
	 * Specifies the standard deviation on a trim operation.
	 *
	 * Alias for: `trimSd`
	 *
	 * @defaultValue `10`
	 * @see https://docs.imgix.com/apis/url/trim/trim-sd
	 */
	trimsd?: number
	/**
	 * Trim tolerance
	 *
	 * Specifies the tolerance on a trim operation.
	 *
	 * Aliases: `trimtol`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/trim/trim-tol
	 */
	trimTol?: number
	/**
	 * Trim tolerance
	 *
	 * Specifies the tolerance on a trim operation.
	 *
	 * Alias for: `trimTol`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/trim/trim-tol
	 */
	trimtol?: number
	/**
	 * Trim image
	 *
	 * Trims the source image.
	 *
	 * @see https://docs.imgix.com/apis/url/trim/trim
	 */
	trim?: "auto" | "color"
	/**
	 * Text align
	 *
	 * Sets the vertical and horizontal alignment of rendered text relative to the base image.
	 *
	 * Aliases: `txtalign`, `ta`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-align
	 */
	txtAlign?: ("top" | "middle" | "bottom" | "left" | "center" | "right")[]
	/**
	 * Text align
	 *
	 * Sets the vertical and horizontal alignment of rendered text relative to the base image.
	 *
	 * Alias for: `txtAlign`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-align
	 */
	txtalign?: ("top" | "middle" | "bottom" | "left" | "center" | "right")[]
	/**
	 * Text align
	 *
	 * Sets the vertical and horizontal alignment of rendered text relative to the base image.
	 *
	 * Alias for: `txtAlign`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-align
	 */
	ta?: ("top" | "middle" | "bottom" | "left" | "center" | "right")[]
	/**
	 * Text clipping mode
	 *
	 * Sets the clipping properties of rendered text.
	 *
	 * Aliases: `txtclip`, `tcl`
	 *
	 * @defaultValue `"end"`
	 * @see https://docs.imgix.com/apis/url/text/txt-clip
	 */
	txtClip?: ("start" | "middle" | "end" | "ellipsis")[]
	/**
	 * Text clipping mode
	 *
	 * Sets the clipping properties of rendered text.
	 *
	 * Alias for: `txtClip`
	 *
	 * @defaultValue `"end"`
	 * @see https://docs.imgix.com/apis/url/text/txt-clip
	 */
	txtclip?: ("start" | "middle" | "end" | "ellipsis")[]
	/**
	 * Text clipping mode
	 *
	 * Sets the clipping properties of rendered text.
	 *
	 * Alias for: `txtClip`
	 *
	 * @defaultValue `"end"`
	 * @see https://docs.imgix.com/apis/url/text/txt-clip
	 */
	tcl?: ("start" | "middle" | "end" | "ellipsis")[]
	/**
	 * Text color
	 *
	 * Specifies the color of rendered text.
	 *
	 * Aliases: `txtcolor`, `txtClr`, `txtclr`, `tc`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-color
	 */
	txtColor?: string | ColorKeyword
	/**
	 * Text color
	 *
	 * Specifies the color of rendered text.
	 *
	 * Alias for: `txtColor`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-color
	 */
	txtcolor?: string | ColorKeyword
	/**
	 * Text color
	 *
	 * Specifies the color of rendered text.
	 *
	 * Alias for: `txtColor`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-color
	 */
	txtClr?: string | ColorKeyword
	/**
	 * Text color
	 *
	 * Specifies the color of rendered text.
	 *
	 * Alias for: `txtColor`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-color
	 */
	txtclr?: string | ColorKeyword
	/**
	 * Text color
	 *
	 * Specifies the color of rendered text.
	 *
	 * Alias for: `txtColor`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-color
	 */
	tc?: string | ColorKeyword
	/**
	 * Text fit mode
	 *
	 * Specifies the fit approach for rendered text.
	 *
	 * Aliases: `txtfit`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-fit
	 */
	txtFit?: "max"
	/**
	 * Text fit mode
	 *
	 * Specifies the fit approach for rendered text.
	 *
	 * Alias for: `txtFit`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-fit
	 */
	txtfit?: "max"
	/**
	 * Text font
	 *
	 * Selects a font for rendered text.
	 *
	 * Aliases: `tf`, `txtfont`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-font
	 */
	txtFont?: Font
	/**
	 * Text font
	 *
	 * Selects a font for rendered text.
	 *
	 * Alias for: `txtFont`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-font
	 */
	tf?: Font
	/**
	 * Text font
	 *
	 * Selects a font for rendered text.
	 *
	 * Alias for: `txtFont`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-font
	 */
	txtfont?: Font
	/**
	 * Text leading
	 *
	 * Sets the leading (line spacing) for rendered text. Only works on the multi-line text endpoint.
	 *
	 * Aliases: `txtlead`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/typesetting/txt-lead
	 */
	txtLead?: number
	/**
	 * Text leading
	 *
	 * Sets the leading (line spacing) for rendered text. Only works on the multi-line text endpoint.
	 *
	 * Alias for: `txtLead`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/typesetting/txt-lead
	 */
	txtlead?: number
	/**
	 * Text outline color
	 *
	 * Specifies a text outline color.
	 *
	 * Aliases: `txtlinecolor`, `txtLineClr`, `txtlineclr`
	 *
	 * @defaultValue `"fff"`
	 * @see https://docs.imgix.com/apis/url/text/txt-line-color
	 */
	txtLineColor?: string | ColorKeyword
	/**
	 * Text outline color
	 *
	 * Specifies a text outline color.
	 *
	 * Alias for: `txtLineColor`
	 *
	 * @defaultValue `"fff"`
	 * @see https://docs.imgix.com/apis/url/text/txt-line-color
	 */
	txtlinecolor?: string | ColorKeyword
	/**
	 * Text outline color
	 *
	 * Specifies a text outline color.
	 *
	 * Alias for: `txtLineColor`
	 *
	 * @defaultValue `"fff"`
	 * @see https://docs.imgix.com/apis/url/text/txt-line-color
	 */
	txtLineClr?: string | ColorKeyword
	/**
	 * Text outline color
	 *
	 * Specifies a text outline color.
	 *
	 * Alias for: `txtLineColor`
	 *
	 * @defaultValue `"fff"`
	 * @see https://docs.imgix.com/apis/url/text/txt-line-color
	 */
	txtlineclr?: string | ColorKeyword
	/**
	 * Text outline
	 *
	 * Outlines the rendered text with a specified color.
	 *
	 * Aliases: `txtline`, `tl`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/text/txt-line
	 */
	txtLine?: number
	/**
	 * Text outline
	 *
	 * Outlines the rendered text with a specified color.
	 *
	 * Alias for: `txtLine`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/text/txt-line
	 */
	txtline?: number
	/**
	 * Text outline
	 *
	 * Outlines the rendered text with a specified color.
	 *
	 * Alias for: `txtLine`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/text/txt-line
	 */
	tl?: number
	/**
	 * Text padding
	 *
	 * Specifies the padding (in device-independent pixels) between a textbox and the edges of the
	 * base image.
	 *
	 * Aliases: `txtpad`, `tp`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-pad
	 */
	txtPad?: number
	/**
	 * Text padding
	 *
	 * Specifies the padding (in device-independent pixels) between a textbox and the edges of the
	 * base image.
	 *
	 * Alias for: `txtPad`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-pad
	 */
	txtpad?: number
	/**
	 * Text padding
	 *
	 * Specifies the padding (in device-independent pixels) between a textbox and the edges of the
	 * base image.
	 *
	 * Alias for: `txtPad`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-pad
	 */
	tp?: number
	/**
	 * Text shadow
	 *
	 * Applies a shadow to rendered text.
	 *
	 * Aliases: `txtshad`, `tsh`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/text/txt-shad
	 */
	txtShad?: number
	/**
	 * Text shadow
	 *
	 * Applies a shadow to rendered text.
	 *
	 * Alias for: `txtShad`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/text/txt-shad
	 */
	txtshad?: number
	/**
	 * Text shadow
	 *
	 * Applies a shadow to rendered text.
	 *
	 * Alias for: `txtShad`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/text/txt-shad
	 */
	tsh?: number
	/**
	 * Text font size
	 *
	 * Sets the font size of rendered text.
	 *
	 * Aliases: `tsz`, `txtsize`
	 *
	 * @defaultValue `12`
	 * @see https://docs.imgix.com/apis/url/text/txt-size
	 */
	txtSize?: number
	/**
	 * Text font size
	 *
	 * Sets the font size of rendered text.
	 *
	 * Alias for: `txtSize`
	 *
	 * @defaultValue `12`
	 * @see https://docs.imgix.com/apis/url/text/txt-size
	 */
	tsz?: number
	/**
	 * Text font size
	 *
	 * Sets the font size of rendered text.
	 *
	 * Alias for: `txtSize`
	 *
	 * @defaultValue `12`
	 * @see https://docs.imgix.com/apis/url/text/txt-size
	 */
	txtsize?: number
	/**
	 * Text tracking
	 *
	 * Sets the tracking (letter spacing) for rendered text. Only works on the multi-line text
	 * endpoint.
	 *
	 * Aliases: `txttrack`, `tt`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/typesetting/txt-track
	 */
	txtTrack?: number
	/**
	 * Text tracking
	 *
	 * Sets the tracking (letter spacing) for rendered text. Only works on the multi-line text
	 * endpoint.
	 *
	 * Alias for: `txtTrack`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/typesetting/txt-track
	 */
	txttrack?: number
	/**
	 * Text tracking
	 *
	 * Sets the tracking (letter spacing) for rendered text. Only works on the multi-line text
	 * endpoint.
	 *
	 * Alias for: `txtTrack`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/typesetting/txt-track
	 */
	tt?: number
	/**
	 * Text width
	 *
	 * Sets the width of rendered text.
	 *
	 * Aliases: `txtwidth`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-width
	 */
	txtWidth?: number
	/**
	 * Text width
	 *
	 * Sets the width of rendered text.
	 *
	 * Alias for: `txtWidth`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt-width
	 */
	txtwidth?: number
	/**
	 * Text x position
	 *
	 * Sets the horizontal (x) position of the text in pixels relative to the left edge of the base
	 * image.
	 *
	 * Aliases: `txtx`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/text/txt-x
	 */
	txtX?: number
	/**
	 * Text x position
	 *
	 * Sets the horizontal (x) position of the text in pixels relative to the left edge of the base
	 * image.
	 *
	 * Alias for: `txtX`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/text/txt-x
	 */
	txtx?: number
	/**
	 * Text y position
	 *
	 * Sets the vertical (y) position of the text in pixels relative to the top edge of the base
	 * image.
	 *
	 * Aliases: `txty`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/text/txt-y
	 */
	txtY?: number
	/**
	 * Text y position
	 *
	 * Sets the vertical (y) position of the text in pixels relative to the top edge of the base
	 * image.
	 *
	 * Alias for: `txtY`
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/text/txt-y
	 */
	txty?: number
	/**
	 * Text string
	 *
	 * Sets the text string to render.
	 *
	 * Aliases: `t`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt
	 */
	txt?: string
	/**
	 * Text string
	 *
	 * Sets the text string to render.
	 *
	 * Alias for: `txt`
	 *
	 * @see https://docs.imgix.com/apis/url/text/txt
	 */
	t?: string
	/**
	 * Super resolution fallback
	 *
	 * Overrides default fallback behavior for super resolution failures
	 *
	 * @defaultValue `true`
	 * @see https://docs.imgix.com/apis/rendering/super-resolution/upscale-fallback
	 */
	upscaleFallback?: boolean
	/**
	 * Super resolution
	 *
	 * Uses generative AI fill to upscale low resolution images.
	 *
	 * @defaultValue `false`
	 * @see https://docs.imgix.com/apis/rendering/super-resolution/upscale
	 */
	upscale?: boolean
	/**
	 * Unsharp mask
	 *
	 * Sharpens the source image using an unsharp mask.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/adjustment/usm
	 */
	usm?: number
	/**
	 * Unsharp mask radius
	 *
	 * Specifies the radius for an unsharp mask operation.
	 *
	 * @defaultValue `2.5`
	 * @see https://docs.imgix.com/apis/url/adjustment/usmrad
	 */
	usmrad?: number
	/**
	 * Vibrance
	 *
	 * Adjusts the vibrance of an image.
	 *
	 * @defaultValue `0`
	 * @see https://docs.imgix.com/apis/url/adjustment/vib
	 */
	vib?: number
	/**
	 * Image width
	 *
	 * Adjusts the width of the output image.
	 *
	 * Aliases: `width`
	 *
	 * @see https://docs.imgix.com/apis/url/size/w
	 */
	w?: number
	/**
	 * Image width
	 *
	 * Adjusts the width of the output image.
	 *
	 * Alias for: `w`
	 *
	 * @see https://docs.imgix.com/apis/url/size/w
	 */
	width?: number
	/**
	 * Signed URL hash
	 *
	 * Secure a URL to prevent URL parameter changes. Note that this parameter requires a secret token
	 * and should only be generated on a server.
	 *
	 * @see https://docs.imgix.com/setup/securing-images
	 */
	s?: string
}
