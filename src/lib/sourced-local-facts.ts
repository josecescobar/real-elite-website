/**
 * One local paragraph for area pages and service×town pages that still
 * shared too much built HTML with a neighbor (8-word shingles, origin/main
 * f518677).
 *
 * Each sentence states a fact already in that slug's `CITY_DATA` entry
 * (description, neighborhoods, or faqs) or in the matching `CONTENT` entry.
 * Nothing here adds a place, date, count, office, or project those rows do
 * not already state. Housing ages stay area-wide unless the cited sentence
 * itself names the ZIP or place. No owner names and no phone numbers.
 */

export const AREA_PAGE_LOCAL_FACTS: Readonly<Record<string, string>> = {
  'dunn-loring-va':
    'Dunn Loring mail uses ZIP 22027, where I-66 meets the Beltway beside the Dunn Loring-Merrifield Metro. Gallows Road, Prosperity Avenue, Idylwood, and Merrifield are the place names there. The streets mix ramblers, later colonials, and townhouses. Some of these communities also keep an association architectural review beside the county building permit. An address near the Town of Vienna is not, by itself, inside the town.',

  'oakton-va':
    'Oakton is the mailing name along Route 123 between Vienna and Fairfax, ZIP 22124. Hunter Mill and Jermantown Road sit in that area with the Oakton name and the I-66 edge. Houses along Route 123 occupy wooded lots, and later infill shows up closer to I-66. The Oakton name does not put a house inside the Town of Vienna. Some clusters keep an association architectural review beside the county building permit.',

  'aspen-hill-md':
    'Aspen Hill is a census designated place in Montgomery County. Its two primary ZIP codes are 20853 and 20906. Aspen Hill Road, Georgia Avenue, and Connecticut Avenue are the roads named for this place, and these streets stay separate from Fallsgrove and King Farm. Many of the houses date from the mid-1960s.',

  'silver-spring-md':
    'Silver Spring work in the 20901 area follows Georgia Avenue, Colesville Road, and Wayne Avenue, with Sligo among the neighborhood names. Many of those houses date from the late 1950s. A house on Georgia Avenue and a house on Wayne Avenue are not the same scope for a kitchen, primary suite, or lower level.',

  'colesville-md':
    'Colesville work in the 20905 area follows New Hampshire Avenue, Randolph Road, Colesville Road, and Notley Road. Many of those houses date from the early 1980s. A house on New Hampshire Avenue and a house off Randolph Road are not the same kitchen, primary suite, or lower-level scope.',

  'derwood-md':
    'Derwood work in the 20855 area follows Muncaster Mill Road, Redland Road, Needwood Road, and Shady Grove Road. Many of the houses date from the early 1980s. The City of Rockville and the City of Gaithersburg are city permit only, so a Derwood parcel is confirmed before a filing office is assumed.',

  'burke-va':
    'Burke is unincorporated Fairfax County in ZIP 22015. Burke Centre, Lake Braddock, and the streets around Burke Lake are mostly 1970s through 1990s single-family houses on public water and sewer. Burke Station and Longwood Knolls are also place names here. Burke Centre keeps its own architectural review beside the county building permit.',

  'reston-va':
    'Reston is an unincorporated planned community in Fairfax County. The original villages, and the houses around Lake Anne and Lake Audubon, are mostly 1960s through 1980s on public water and sewer, with later housing toward Reston Town Center and the Silver Line. Hunters Woods, South Lakes, and North Point are among the neighborhood names. ZIPs 20190, 20191, and 20194 cover the community. Exterior changes also go through Reston Association design review.',

  'aldie-va':
    'Aldie is an unincorporated village on Route 50 in southern Loudoun. The village and its mill sit in the Aldie Historic and Cultural Conservation District, where exterior changes such as additions, porches, accessory buildings, and material changes need a Certificate of Appropriateness from the Historic District Review Committee before work starts. Willowsford is a newer community nearby and a separate review from that village overlay, with the community architectural standards where those apply. Acreage lots are often on well and septic.',

  'middleburg-va':
    'Middleburg is an incorporated Loudoun town on Route 50. Parcels along Atoka Road, Foxcroft Road, and Goose Creek often sit in unincorporated county even when the mailing name says Middleburg, and many of those lots are on well and septic. Inside town, exterior work in the Historic District needs a Certificate of Appropriateness from the Historic District Review Committee. Complete applications are due 14 days before the meeting, and decks are on the town published list for that certificate. A kitchen or primary suite on Main Street is a town-limits question. The same rooms on Atoka Road, Foxcroft Road, or Goose Creek are often a county parcel.',

  'south-riding-va':
    'South Riding is a planned community in southeastern Loudoun along Route 50. The Board of Supervisors approved it in 1993, and houses have been built since the mid-1990s. The South Riding Proprietary, incorporated in 1995, governs common areas and architectural standards. Town Center, Center Street, and the residential sections are the neighborhoods. Homes are on public water and sewer, and many still have unfinished basements and builder-grade kitchens and primary baths. Exterior changes need the proprietary review as well as the county permit.',

  'sterling-va':
    'Sterling is an unincorporated community in eastern Loudoun between Route 7 and Route 28. Sterling Park dates from the early 1960s. Cascades, Potomac Falls, Sugarland Run, Countryside, and Lowes Island are mostly 1980s through 2000s houses on public water and sewer. Several of those communities require association architectural review for exterior work. Older Sterling Park houses are the ones most often opened for a new kitchen, a primary suite, or a finished lower level.',

  'lansdowne-va':
    'Lansdowne is a planned community on former plantation land between Route 7 and the Potomac River, a few miles east of Leesburg, and it is unincorporated Loudoun County. The 2020 census counted 12,427 residents. Lansdowne Resort, Inova Loudoun Hospital, and Lansdowne Woods, a gated community for residents 55 and older, are here, and a section of the Potomac Heritage Trail runs through the area. Many houses use a Leesburg mailing address, which does not make the parcel Town of Leesburg zoning. The housing is mostly 1990s and 2000s production and custom homes on public water and sewer, with unfinished basements and builder-grade kitchens and primary baths.',

  'rockville-md':
    'Rockville work covers ZIP 20850 and ZIP 20852. Many houses in 20850 date from the 1990s, including Fallsgrove and King Farm. Many houses in 20852 date from the 1980s, along Montrose Road and in Hungerford. The City of Rockville is city permit only. Inside the city, applications go through MGO Connect at the Inspection Services Division in Rockville City Hall, 111 Maryland Avenue.',

  'leesburg-va':
    'Leesburg is the Loudoun County seat and an incorporated town. Town limits cover Old Town and the streets around it. West of Route 15 is a separate part of the area from Lansdowne on the Potomac and River Creek, which sit in unincorporated county even when the mailing name says Leesburg. Exterior work in the Old and Historic District goes through the Town Board of Architectural Review. Inside town limits, town zoning is approved before the county issues the building permit. Route 9 meets Route 7 in Leesburg.',

  'fort-hunt-va':
    'Fort Hunt is a mailing name along Fort Hunt Road and the George Washington Memorial Parkway. ZIP 22308 uses an Alexandria mailing name, which does not decide the jurisdiction. Hollin Hills, Wellington, and Collingwood are the neighborhood names. Houses along the parkway sit on larger lots, including Hollin Hills. The parcel decides whether the city or the county is the building office.',

  'ashburn-va':
    'Old Ashburn is the crossroads on Ashburn Road, where the Ashburn Colored School still stands. It is a one-room schoolhouse built about 1892 that taught Black students in grades 1 to 7 until 1958 and was restored by students beginning in 2016. The Virginia Department of Historic Resources placed a marker there in 2017. Most of the housing is 1990s through 2010s production and custom homes on public water and sewer, with unfinished basements and builder-grade kitchens and primary baths. Brambleton, Broadlands, Ashburn Farm, One Loudoun, Loudoun Valley Estates, and Belmont Greene are the communities. The Metro Silver Line Ashburn station opened on November 15, 2022 as the western end of the line, the same day as the Loudoun Gateway and Dulles Airport stations.',

  'mercersburg-pa':
    'Mercersburg is a borough in Franklin County with its own government, not a township counter. Land use is handled by borough staff under the subdivision and land-use ordinance, and that borough land-use permit comes before the building permit. Other borough permits, such as sidewalk or curb work, can also apply. A kitchen, primary suite, or addition inside the borough starts with that borough sequence.',

  'waynesboro-pa':
    'Waynesboro is a borough in Franklin County. Most projects need a zoning and land-use permit from the borough before a building permit, and the borough permit or an exemption is required first. Building permits are issued by PA Municipal Code Alliance at 380 Wayne Avenue, Chambersburg, or by Commonwealth Code Inspection Services at 1102 Sheller Avenue, Chambersburg. Check the deed for restrictions before a kitchen, primary suite, or addition is drawn.',

  'mclean-va':
    'McLean is unincorporated Fairfax County. ZIP 22101 covers the estate streets along Georgetown Pike, Old Dominion Drive, and Chain Bridge Road: large lots and one-off custom houses. Langley and Chesterbrook are neighborhood names here. ZIP 22102 is closer to Tysons and Route 123, with more attached housing around the commercial core. Some neighborhoods require association architectural review, and many estate streets do not.',

  'greencastle-pa':
    'Greencastle is a borough in Franklin County, ZIP 17225, and it is not a township. Work inside borough limits needs a land-use and zoning permit from the borough zoning officer before a building permit. The borough office is 60 North Washington Street, Greencastle. The borough refers to Historic District Maps, and the parcel is checked against them before a kitchen or primary suite is drawn.',

  'alexandria-va':
    'Alexandria is an independent city, not Fairfax County. Old Town, Parker-Gray, Del Ray, Belle Haven, Rosemont, and North Ridge are the neighborhoods. Exterior work in the Old and Historic Alexandria District or the Parker-Gray District, and on buildings the council has designated as 100-year-old, needs a Certificate of Appropriateness from the Board of Architectural Review when the change is visible from a public way. Demolition of more than 25 square feet of material needs a Permit to Demolish regardless of visibility. Interior kitchens and baths do not need that review unless the work changes the outside. Fort Hunt, ZIP 22308, uses an Alexandria mailing address and is mostly Fairfax County.',

  'bristow-va':
    'Bristow is unincorporated Prince William County, ZIP 20136, along Linton Hall Road between Gainesville and Nokesville. Bristoe Station Battlefield Heritage Park is a county park of about 140 acres on Tenth Alabama Way, with more than two miles of walking and equestrian trails. It preserves the ground of the Battle of Kettle Run on August 27, 1862 and the Battle of Bristoe Station on October 14, 1863. Prince William County acquired the site in 2007. The Broad Run/Airport station, the end of the Virginia Railway Express Manassas Line, sits on Piper Lane beside Manassas Regional Airport, so many Bristow homeowners commute by rail. Braemar, Victory Lakes, and the Linton Hall subdivisions are mostly 1990s and 2000s houses on public water and sewer, many with unfinished basements. Building permits go through the Prince William County Department of Development Services, not a town office.',

  'haymarket-va':
    'Haymarket is an incorporated town in western Prince William County, ZIP 20169, at I-66 and Route 15. The incorporated town is the village along Washington Street. Piedmont and Dominion Valley sit in the county around it and use the same ZIP. Since January 15, 2018, the county issues building permits inside the town, and the town still requires zoning approval before that application. The houses are mostly 1990s through 2010s production and custom homes on public water and sewer. A basement or primary suite on Washington Street is a town-limits question. The same rooms in Piedmont or Dominion Valley are county parcels that also carry association architectural review.',

  'lovettsville-va':
    'Lovettsville began as the German Settlement. German families were living here by the 1730s, David Lovett subdivided quarter-acre lots in 1820, the town took the name Lovettsville in 1828, and it was re-incorporated in 1876. The roughly 90-acre Lovettsville Historic District was listed on the National Register of Historic Places and the Virginia Landmarks Register in 2012. That listing is separate from the county six historic overlay districts, and Lovettsville is not one of those six. Route 287, the Berlin Turnpike, runs north to the Potomac, where the bridge carries it into Maryland as Route 17 and Brunswick. The town is a 19th-century village with later houses on lots that are often on well and septic.',

  'round-hill-va':
    'Round Hill was incorporated on February 5, 1900. It sits at Route 7 and Route 719, Woodgrove Road, in the Blue Ridge foothills, about 50 miles northwest of Washington. The town is named for a 910-foot hill about two miles southwest of the center that Union and Confederate troops used as a signal post during the Civil War. Loudoun Street is the village core. Farmland and newer houses on larger lots begin soon after that core, toward the county line, and many of those lots are on well and septic rather than town utilities. Round Hill is not one of the county six historic overlay districts.',

  'gainesville-va':
    'Gainesville is unincorporated Prince William County, ZIP 20155, along I-66 and Route 29, and it is the nearest community to Manassas National Battlefield Park. Brawner Farm, where the Second Battle of Manassas began in August 1862, is a museum on the Second Battle of Bull Run, reached off Pageland Lane. Route 29 passes through the park as a two-lane road for about three miles, and the Gainesville Interchange joins Route 29, I-66, and Linton Hall Road. Route 234 links Route 29 near Gainesville to Route 15 near Haymarket. Heritage Hunt, off Route 29 at Heathcote Boulevard, is a gated community for residents 55 and older on more than 750 acres with its own golf course and clubhouses. Virginia Gateway and the subdivisions off Route 29 are mostly 1990s through 2010s houses on public water and sewer.',

  'chambersburg-pa':
    'Chambersburg is a borough and the county seat of Franklin County. It is not the rest of the county. A land-use permit from Land Use and Community Development comes first. That office is on the second floor of Borough Hall, 100 South Second Street. After the borough approves, the construction permit is the next step. Chapter 113 of the borough code adopts the Pennsylvania Uniform Construction Code. A kitchen, primary suite, or addition inside the borough is that Borough Hall sequence.',

  'hamilton-va':
    'Hamilton was first settled in the 1730s and was named in 1835. Its train station dates from 1870, one of the oldest on the Washington and Old Dominion line, and the railroad right-of-way is now the W&OD Trail through town. In the late 1800s Hamilton was the second-largest town in Loudoun County, until a fire in 1926 consumed much of its commercial buildings. The core is a small 19th-century village between Purcellville and Leesburg on Route 7. Houses toward the edges often sit on well and septic rather than town utilities. Hamilton is not one of the county six historic overlay districts.',

  'ashton-md':
    'Ashton is eastern Montgomery County, ZIP 20861, along MD 108 toward New Hampshire Avenue. Sandy Spring shares that ZIP, and Norwood Road is one of the neighborhood names. A house on its own well and septic has additional requirements, and plumbing questions go to WSSC.',

  'olney-md':
    'Olney is Montgomery County, ZIP 20832, where Georgia Avenue, MD 97, meets MD 108. Cashell Road and Olney-Laytonsville Road are the other neighborhood names. The houses are established neighborhoods off that crossing. A Georgia Avenue house and a house off MD 108 are not the same scope.',

  'purcellville-va':
    'Purcellville was incorporated on March 14, 1908, after the Washington and Old Dominion Railroad reached it in 1874. It is the western end of the W&OD Trail, which ends at the restored train station, and it is the largest of the western Loudoun towns. Route 287, the Berlin Turnpike, begins at Business Route 7 in town. The housing is a late-19th and early-20th century village along Main Street, Business Route 7, plus later subdivisions. Wright Farm and Mayfair sit in the county Joint Land Management Area beside the town and follow county rules even when the mailing name says Purcellville.',

  'lake-ridge-va':
    'Lake Ridge is ZIP 22192 in Prince William County. That ZIP is centered on Lake Ridge, with a median year built of 1987, even though the postal name on 22192 is Woodbridge. It is not the Woodbridge area of ZIP 22191, and it is not Dale City. Buckland is the only historic overlay the county names, and Lake Ridge is not on that list. A kitchen, primary suite, or lower level here is a Lake Ridge house, not a 22191 house.',

  'woodbridge-va':
    'Woodbridge here is the Prince William County area of ZIP 22191, where the median year built is 1999. ZIP 22192 is Lake Ridge. ZIP 22193 is Dale City. Woodbridge is not on the county historic-overlay list, and Buckland is the only name that list carries. The Town of Occoquan is a different permit path. A kitchen or primary suite in this 22191 area is not a Lake Ridge house and not an Occoquan town parcel.',

  'inwood-wv':
    'Inwood is an unincorporated community in Berkeley County near I-81. The Route 51 corridor, Ridge Road, Highway 9, Inwood Orchards, and the Gerrardstown Road area are the sections. New subdivisions and single-family houses along Route 51 have been replacing farmland. A kitchen, primary suite, deck, or addition along that Route 51 corridor is that Inwood stock.',

  'spring-mills-wv':
    'Spring Mills grew along Route 11 south of Martinsburg, anchored by Spring Mills High School. Sunridge and Spring Ridge feature modern homes with composite decks, vinyl and fiber cement siding, and architectural shingle roofs. Eagle School Road is another section along that corridor. A deck, roof, or primary suite in Sunridge or Spring Ridge starts from those newer houses.',

  'fayetteville-pa':
    'Fayetteville is an unincorporated community in Franklin County, not a borough. The place sits in Greene Township and Guilford Township, so one mailing address is not one permit counter. Greene Township land use is at 1145 Garver Lane, Chambersburg. Guilford Township zoning, including land-use and driveway permit requests, is at 115 Spring Valley Road, Chambersburg. A kitchen or addition here starts by naming which of those two townships holds the parcel.',

  'fort-loudon-pa':
    'Fort Loudon is a community in Peters Township, Franklin County, and it is not a borough. Peters Township lists Fort Loudon with Upton, Lemasters, Markes, and Cove Gap as places under the township supervisors. Mercersburg is a separate borough. The municipal office is 5000 Steel Avenue, Lemasters, open Monday, Tuesday, and Thursday. Fort Loudon is not in Loudoun County, Virginia. A kitchen or addition here is a Peters Township parcel, not a Mercersburg borough permit.',

  'dickerson-md':
    'Dickerson is western Montgomery County, ZIP 20842, along MD 28 toward the Potomac and the Monocacy. Dickerson Road is one of the neighborhood names. It is farm and village lots, not a Bethesda street and not the Town of Poolesville. A kitchen, primary suite, or addition on a 20842 farm lot is a different house from a street inside Poolesville or Bethesda.',

  'waterford-va':
    'Waterford is an unincorporated village northwest of Leesburg. The county Waterford Historic and Cultural Conservation District covers the central village, and the National Historic Landmark boundary is larger than that county district. Main Street, Second Street, and the mill are the center. Most exterior changes there, including additions, porches, new accessory buildings, and material changes, need a Certificate of Appropriateness before work starts. Ordinary repairs that do not change design, material, or appearance are the exception the county publishes. Interior kitchens, primary baths, and lower levels do not need that exterior review unless the work changes the outside.',

  'great-falls-va':
    'Great Falls is an unincorporated community in northern Fairfax County, ZIP 22066. Georgetown Pike, Riverbend Road, and Seneca Road carry large-lot custom houses, and Walker Road and Springvale Road are neighborhood names here. It is not one master-planned community. Where a lot is on a private well or septic system, a bedroom addition also needs Health Department approval before the building permit.',

  'ellicott-city-md':
    'Ellicott City work covers ZIP 21042 and ZIP 21043. Main Street and the Patapsco are one part of that mailing area. Courthouse Drive and Frederick Road are also neighborhood names. Those ZIP codes do not, by themselves, name the county. When the parcel is in Howard County, questions go to the Department of Inspections, Licenses and Permits at 3430 Courthouse Drive, and a house on a private well and septic needs Health Department approval first.',

  'marriottsville-md':
    'Marriottsville work is ZIP 21104, along Marriottsville Road near the Patapsco. Old Frederick Road is one of the neighborhood names. The houses are detached homes on county lots, not Ellicott City Main Street. A 21104 mailing address does not decide the county. When the parcel is in Howard County and the house is on a private well and septic, Health Department approval comes before the permit.',

  'ranson-wv':
    'Ranson includes Old Town Ranson, the Flowing Springs development, Powhatan Place, the Harpers Ferry Road area, and the Fairfax Boulevard corridor. Flowing Springs and Powhatan Place brought newer houses. Fairfax Boulevard is where urban renewal has been changing commercial space. A kitchen, deck, or lower level in Flowing Springs is a different house from one in Old Town Ranson.',
};

export const SERVICE_PAGE_LOCAL_FACTS: Readonly<Record<string, string>> = {
  'bathrooms-leesburg-va':
    'A Leesburg bathroom is either inside the incorporated town or on a parcel that only uses the Leesburg mailing name. Town limits cover Historic Old Town and the streets around it. West of Route 15 is its own part of the area. Lansdowne on the Potomac and River Creek sit in unincorporated county, so a primary bath there is not Town of Leesburg zoning even when the envelope says Leesburg. Inside town limits, the county building permit for plumbing relocation waits on town zoning. A purely interior bath with no window, skylight, or exterior opening usually skips association review. An exterior opening, or exterior work in the Old and Historic District, goes through the Town Board of Architectural Review. Waterproofing and slope to the drain are written for that room. Route 9 meets Route 7 in town.',

  'kitchens-leesburg-va':
    'A Leesburg kitchen follows the town-versus-mailing split of the incorporated seat. Historic Old Town and the streets inside town limits take town zoning. West of Route 15 is a separate part of the area. Lansdowne on the Potomac and River Creek keep a Leesburg mailing address and still sit in unincorporated county, so opening a wall there is a county drawing. Inside town, the county building permit for a load-bearing opening, or for a plumbing relocation, waits on town zoning. Association review usually applies only when the kitchen changes a window or another exterior element. Exterior work in the Old and Historic District goes through the Town Board of Architectural Review. Cabinet weeks are written on the timeline before demo. Route 9 meets Route 7 in town.',

  'remodeling-ashburn-va':
    'Ashburn remodeling is unincorporated Loudoun, not an incorporated town. Old Ashburn is the crossroads on Ashburn Road, where the one-room Ashburn Colored School, built about 1892, taught Black students in grades 1 to 7 until 1958, was restored by students beginning in 2016, and received a Virginia Department of Historic Resources marker in 2017. Most of the housing is 1990s through 2010s production and custom homes on public water and sewer, with unfinished basements and builder-grade kitchens and primary baths. Brambleton, Broadlands, Ashburn Farm, One Loudoun, Loudoun Valley Estates, and Belmont Greene are the communities. Brambleton reviews essentially all exterior changes. The Metro Silver Line Ashburn station opened on November 15, 2022 as the western end of the line, the same day as Loudoun Gateway and Dulles Airport.',

  'remodeling-leesburg-va':
    'Leesburg remodeling splits at the town line. Historic Old Town and the surrounding streets inside the incorporated limits take town zoning, and exterior work in the Old and Historic District goes through the Town Board of Architectural Review. West of Route 15 is its own part of the area. Lansdowne on the Potomac and River Creek use a Leesburg mailing address and sit in unincorporated county, so a whole-home remodel there does not start as town zoning. Inside town, anything that relocates plumbing or electrical, opens a wall, or changes the exterior waits on town zoning before the county building permit. Pure interior cosmetic work, such as paint, cabinet fronts left in place, or tile on tile in an unchanged footprint, usually skips both town zoning and association review. Route 9 meets Route 7 in the town.',

  'additions-ashburn-va':
    'An Ashburn addition is on unincorporated Loudoun housing, mostly 1990s through 2010s homes on public water and sewer in Brambleton, Broadlands, Ashburn Farm, One Loudoun, Loudoun Valley Estates, or Belmont Greene, with unfinished basements and builder-grade kitchens. Brambleton reviews essentially all exterior changes, so the association packet runs beside the county drawing. Old Ashburn, the Ashburn Road crossroads, is the older landmark: the one-room schoolhouse there dates to about 1892. The Silver Line station at Ashburn opened November 15, 2022.',

  'additions-middleburg-va':
    'A Middleburg addition is either inside the incorporated town on Route 50 or on a parcel along Atoka Road, Foxcroft Road, or Goose Creek that often sits in unincorporated county on well and septic. Inside town, a Zoning Location Permit covers a deck, shed, fence, detached garage, or any work that also needs a county building permit, and the county still expects town zoning first. Exterior work in the Historic District needs a Certificate of Appropriateness from the Historic District Review Committee, with complete applications due 14 days before the meeting. Decks are on that published list. A bedroom addition on a well-and-septic lot needs Health Department approval before the building permit. Main Street is the town-limits case. Atoka, Foxcroft, and Goose Creek are the county-lot case.',

  'roofing-ashburn-va':
    'Ashburn roofs sit on unincorporated Loudoun houses, mostly 1990s through 2010s production and custom homes in Brambleton, Broadlands, Ashburn Farm, One Loudoun, Loudoun Valley Estates, and Belmont Greene. Brambleton design review covers essentially all exterior changes, including color and material, and removals. One Loudoun and Ashburn Farm use their current packet. The Ashburn Silver Line station opened November 15, 2022, at the western end of the line.',

  'siding-ashburn-va':
    'Ashburn siding is an exterior change on unincorporated Loudoun houses in Brambleton, Broadlands, Ashburn Farm, One Loudoun, Loudoun Valley Estates, and Belmont Greene. Those communities are mostly 1990s through 2010s production and custom homes. Brambleton reviews essentially all exterior changes, including color and material. Broadlands requires Modifications Subcommittee written consent before visible exterior work. One Loudoun and Ashburn Farm use the current packet. The Ashburn Colored School at the Ashburn Road crossroads was built about 1892.',

  'roofing-leesburg-va':
    'A Leesburg roof is either inside the incorporated town or on a Lansdowne or River Creek parcel that only uses the Leesburg mailing name. Town limits cover Historic Old Town and the streets around it. West of Route 15 is its own part of the area. Inside town, exterior work that also needs a county building permit starts with town zoning. If the parcel is in the H-1 Old and Historic District, a roof replacement or material change needs a Certificate of Appropriateness. Lansdowne and River Creek stay in unincorporated county. Route 9 meets Route 7 in town.',

  'additions-leesburg-va':
    'A Leesburg addition is drawn against the town line. Historic Old Town and the streets inside the incorporated limits need town zoning before the county building permit, and exterior work in the Old and Historic District goes through the Town Board of Architectural Review. West of Route 15 is a separate part of the area. Lansdowne on the Potomac and River Creek keep the Leesburg mailing name and sit in unincorporated county. Route 9 meets Route 7 in the town. An addition in River Creek or Lansdowne is a county parcel, not an Old Town certificate.',

  'bathrooms-waterford-va':
    'A Waterford bathroom in the central village sits inside the county Waterford Historic and Cultural Conservation District. Main Street, Second Street, and the mill mark that center. The National Historic Landmark boundary is larger than the county district. An interior primary bath or lower level does not need the exterior certificate unless the work changes the outside, such as a new window. Many village and edge lots are on well and septic. The village is northwest of Leesburg.',

  'siding-leesburg-va':
    'Leesburg siding is exterior work, so the town line matters. Historic Old Town and the streets inside town limits start with town zoning, and the county building permit follows. H-1 Old and Historic District parcels need a Certificate of Appropriateness before a material or color change. Lansdowne on the Potomac and River Creek use a Leesburg mailing address and sit in unincorporated county, so a siding change there does not start as a town historic-district certificate. West of Route 15 is its own part of the area. Route 9 meets Route 7 in the town.',

  'bathrooms-hamilton-va':
    'A Hamilton bathroom sits in a small 19th-century village on Route 7 between Purcellville and Leesburg. The town was settled in the 1730s, named in 1835, and its train station dates from 1870 on the line whose right-of-way is now the W&OD Trail. A fire in 1926 consumed much of the commercial buildings. Houses toward the edges often sit on well and septic rather than town utilities. Hamilton is not one of the county six historic overlay districts, so an ordinary interior bath does not need a county Certificate of Appropriateness. Inside town limits, town zoning is approved before the county building permit.',

  'bathrooms-ashburn-va':
    'An Ashburn bathroom is a wet-area remodel in Brambleton, Broadlands, One Loudoun, Ashburn Farm, Belmont Greene, or Loudoun Valley Estates. Those are 1990s through 2010s production and custom homes on public water and sewer, often with a builder-grade primary bath. Association review usually applies only when the bath changes a window, skylight, or other exterior element. The Ashburn Road crossroads still has the one-room schoolhouse built about 1892. The Silver Line station opened November 15, 2022.',
};
