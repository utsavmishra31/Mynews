import { formatPublishTime } from './dateUtils';

export interface Article {
  id?: string;
  slug: string;
  title: string;
  subtitle?: string;
  description: string;
  leadParagraph?: string;
  content: string[];
  paragraphs?: { text: string }[];
  imageUrl: string;
  imageCaption?: string;
  inlineImages?: { imageUrl: string; caption?: string; paragraphIndex?: number }[];
  category: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  publishedAt: string;
  updatedAt?: string;
  readTime: string;
  href?: string;
  status?: 'published' | 'draft';
  isTopStory?: boolean;
  sidebarStory1?: string;
  sidebarStory2?: string;
  sidebarStory3?: string;
  sidebarStory4?: string;
  sidebarStory5?: string;
}

export const ARTICLES_DATA: Article[] = [
  {
    slug: 'global-climate-summit-clean-energy-pact',
    title: 'Global Climate Summit Reaches Historic Clean Energy Pact',
    subtitle: 'World leaders agree on aggressive carbon reduction targets as international delegates finalize new financial pledges for developing nations.',
    description: 'World leaders agree on aggressive carbon reduction targets as international delegates finalize new financial pledges for developing nations.',
    content: [
      'International delegates in Geneva have concluded a landmark round of climate negotiations, agreeing on a legally binding framework aimed at accelerating clean energy infrastructure adoption across both industrialized and emerging economies.',
      'The multi-trillion dollar roadmap includes dedicated funding for resilient grid modernizations, cross-border high-voltage direct current lines, and immediate subsidies for commercial-scale energy storage solutions.',
      'Lead negotiators highlighted that the treaty places unprecedented emphasis on transparent monitoring protocols, with satellite-assisted emission tracking scheduled to go live next spring to ensure national compliance.',
      'Developing nations welcomed the enhanced transition fund, which guarantees zero-interest loans and technology transfers to assist rapid shifts away from legacy thermal power generation.',
      'Industry leaders and clean energy consortiums noted that the pact creates long-term regulatory certainty, likely unleashing hundreds of billions in private capital into wind, solar, and next-generation storage markets over the next decade.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Delegates and observers gathered at the international summit hall following the unanimous vote on clean energy protocols.',
    category: 'World',
    authorName: 'Sarah Jenkins',
    authorRole: 'Chief International & Climate Correspondent',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    publishedAt: '2 hrs ago',
    updatedAt: '35 mins ago',
    readTime: '4 min read',
  },
  {
    slug: 'deep-sea-expedition-coral-ecosystem',
    title: 'Deep-Sea Expedition Discovers Vibrant Coral Ecosystem',
    subtitle: 'Marine biologists reveal previously unmapped marine structures teeming with rare bioluminescent species in the Southern Trench.',
    description: 'Marine biologists reveal previously unmapped marine structures teeming with rare bioluminescent species.',
    content: [
      'A deep-ocean exploration initiative operating robotic submersibles at depths exceeding 2,500 meters has documented an expansive cold-water coral reef system previously unknown to science.',
      'Spanning over thirty kilometers along an undersea ridge, the vibrant ecosystem supports dozens of newly cataloged crustaceans, deep-dwelling octopuses, and intricate sponge formations that flourish in total darkness.',
      'Researchers collected high-resolution 3D volumetric scans and genetic samples that could offer insights into natural resilience mechanisms under high hydrostatic pressures and low temperatures.',
      'Oceanographers are now petitioning international maritime authorities to designate the entire ridge system as a protected marine sanctuary to prevent commercial trawling or mineral extraction.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Submersible cameras illuminate bioluminescent deep-water coral clusters along the continental ridge.',
    category: 'Science',
    authorName: 'Dr. Michael Chen',
    authorRole: 'Senior Science & Marine Reporter',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    publishedAt: '4 hrs ago',
    updatedAt: '1 hr ago',
    readTime: '5 min read',
  },
  {
    slug: 'space-telescope-captures-distant-galaxy-cluster',
    title: 'Next-Generation Space Telescope Captures Distant Galaxy Cluster',
    subtitle: 'Astronomers observe gravitational lensing phenomena that date back over 13 billion light years to the cosmic dawn.',
    description: 'Astronomers observe gravitational lensing phenomena that date back over 13 billion light years.',
    content: [
      'Deep infrared observations from the orbital telescope array have delivered the sharpest views yet of a proto-galaxy cluster formed during the earliest epochs of the universe.',
      'Using the gravitational field of an intermediate massive cluster as a natural magnifying lens, astronomers detected distinct star-forming nurseries with chemical signatures indicating near-pristine primordial hydrogen and helium.',
      'The findings challenge existing cosmological simulations by revealing that early galactic structures formed and organized far more rapidly than previously predicted by standard models.',
      'The research team plans follow-up spectroscopic runs over the coming months to measure the velocity dispersions of individual stars within the distant cluster.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Infrared composite rendering of ancient galaxies magnified through massive gravitational lensing.',
    category: 'Innovation',
    authorName: 'Elena Rostova',
    authorRole: 'Aerospace & Astrophysics Editor',
    authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
    publishedAt: 'Yesterday',
    readTime: '6 min read',
  },
  {
    slug: 'financial-markets-stabilize-central-bank-decision',
    title: 'Global Financial Markets Stabilize Following Central Bank Decision',
    subtitle: 'Benchmark bond yields ease as manufacturing output indicators show steady expansion in trade hubs.',
    description: 'Benchmark bond yields ease as manufacturing output indicators show steady expansion in trade hubs.',
    content: [
      'Global equity and currency markets rallied today as coordinated statements from major monetary authorities signaled an end to aggressive interest rate tightening cycles.',
      'Sovereign debt markets recorded significant yield compression, while manufacturing purchasing manager indices across East Asia and Europe returned to expansionary territory.',
      'Economists note that corporate balance sheets have proven more resilient than anticipated, with supply chain normalizations and decreasing logistics costs providing crucial relief to exporters.',
      'Financial analysts suggest that capital expenditure in automation and energy efficiency will drive business investment through the upcoming fiscal quarters.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Trading floor activity reflects renewed investor sentiment as core economic indicators show stabilization.',
    category: 'Business',
    authorName: 'David Sterling',
    authorRole: 'Global Markets & Economics Editor',
    authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
    publishedAt: '5 hrs ago',
    readTime: '3 min read',
  },
  {
    slug: 'renewable-battery-chemistry-lowers-production-costs',
    title: 'Breakthrough in Renewable Battery Chemistry Lowers Production Costs',
    subtitle: 'Engineers develop sodium-ion cells capable of retaining 95% capacity after five thousand charge cycles without rare metals.',
    description: 'Engineers develop sodium-ion cells capable of retaining 95% capacity after five thousand charge cycles.',
    content: [
      'A materials science research consortium has demonstrated a high-durability sodium-ion battery cathode that eliminates the requirement for nickel, cobalt, and lithium.',
      'Pilot production lines have achieved an energy density comparable to commercial lithium-iron-phosphate batteries while reducing estimated bill-of-materials costs by over 40 percent.',
      'The non-flammable electrolyte chemistry allows safe operation across temperature extremes ranging from minus 30 to 60 degrees Celsius without active thermal management overhead.',
      'Automotive manufacturers and stationary grid storage providers have already begun pre-qualifying the new cells for large-scale pilot deployment starting early next year.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Laboratory technicians inspect multi-layer sodium-ion battery cell modules during accelerated cycle testing.',
    category: 'Technology',
    authorName: 'Marcus Vance',
    authorRole: 'Energy Technology Reporter',
    authorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80',
    publishedAt: 'Yesterday',
    readTime: '4 min read',
  },
  {
    slug: 'great-ocean-rebalance-marine-sanctuaries',
    title: 'The Great Ocean Rebalance: How Marine Sanctuaries Are Reversing Species Decline',
    subtitle: 'Dedicated conservation zones show a 400% recovery rate in local fish populations according to decade-long tracking data.',
    description: 'Dedicated conservation zones show a 400% recovery rate in local fish populations according to decade-long tracking data.',
    content: [
      'Comprehensive biological surveys published this week confirm that strictly enforced marine protected areas have triggered dramatic ecological turnarounds in coastal habitats.',
      'Biodiversity metrics across fifty monitored reserve sites revealed significant increases in apex predator counts, coral canopy density, and juvenile fish recruitment rates.',
      'Local coastal communities bordering the sanctuaries have reported spillover benefits, with sustainable artisanal fisheries experiencing record harvest yields outside reserve boundaries.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80',
    category: 'Environment',
    authorName: 'Rachel Thorne',
    authorRole: 'Environmental Policy Analyst',
    authorAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',
    publishedAt: '3 hrs ago',
    readTime: '5 min read',
  },
  {
    slug: 'clean-grid-pioneers-energy-storage',
    title: 'Clean Grid Pioneers: Inside the Lab Redesigning Energy Storage for Megacities',
    subtitle: 'High-density flow batteries promises to store enough intermittent solar energy to power whole urban districts overnight.',
    description: 'High-density flow batteries promises to store enough intermittent solar energy to power whole urban districts overnight.',
    content: [
      'In an industrial research facility in Munich, engineers are scaling up modular redox-flow battery systems designed to integrate directly into urban power substations.',
      'Unlike solid-state cells, flow batteries store energy in non-degrading liquid electrolyte tanks, allowing independent scaling of power rating and overall energy capacity.',
      'Municipal grid operators are testing the system to buffer daytime rooftop solar surpluses for evening peak residential demand.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=1200&auto=format&fit=crop&q=80',
    category: 'Energy',
    authorName: 'Thomas Weber',
    authorRole: 'Industrial & Technology Desk',
    authorAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80',
    publishedAt: '6 hrs ago',
    readTime: '4 min read',
  },
  {
    slug: 'urban-forestry-initiatives-cool-metropolis',
    title: 'Urban Forestry Initiatives Cool Metropolis Centers by 4 Degrees',
    subtitle: 'Metropolitan planners replace asphalt strips with dense mini-forests to mitigate severe heat island effects.',
    description: 'Metropolitan planners replace asphalt strips with dense mini-forests.',
    content: [
      'City councils across three continents are reporting substantial reductions in localized surface temperatures following the implementation of Miyawaki-style micro-forests.',
      'These dense native tree clusters absorb ambient heat, capture airborne particulates, and create natural stormwater drainage channels in high-density downtown blocks.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1200&auto=format&fit=crop&q=80',
    category: 'Architecture',
    authorName: 'Claire Bennett',
    authorRole: 'Urban Design & Habitat Correspondent',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    publishedAt: '12 hrs ago',
    readTime: '3 min read',
  },
  {
    slug: 'evolution-high-speed-rail-transcontinental',
    title: 'The Evolution of High-Speed Rail Across Transcontinental Corridors',
    subtitle: 'Next-gen magnetic levitation prototypes clock test speeds in excess of 600km/h on dedicated vacuum-tube tracks.',
    description: 'Next-gen magnetic levitation prototypes clock test speeds in excess of 600km/h.',
    content: [
      'Engineers have completed low-pressure tube transit trials, demonstrating passenger-grade stability and zero-emission operations at near-aviation velocities.',
      'The technology aims to connect key regional economic hubs within 90 minutes, providing a viable low-carbon alternative to short-haul commercial flights.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=1200&auto=format&fit=crop&q=80',
    category: 'Transport',
    authorName: 'Arthur Kingsford',
    authorRole: 'Infrastructure & Mobility Editor',
    authorAvatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&auto=format&fit=crop&q=80',
    publishedAt: 'Yesterday',
    readTime: '5 min read',
  },
  {
    slug: 'semiconductor-fabrication-precision-manufacturing',
    title: 'Semiconductor Fabrication Plants Bring Precision Manufacturing Home',
    subtitle: 'New cleanroom facilities begin test wafer runs with sub-2nm node architectures.',
    description: 'New cleanroom facilities begin test wafer runs with sub-2nm node architectures.',
    content: [
      'Advanced extreme ultraviolet lithography machines have been powered on in state-of-the-art semiconductor fabs, marking a milestone in domestic silicon supply chain sovereignty.',
      'Commercial production of ultra-dense microchips for AI accelerators and automotive compute is scheduled to scale by next quarter.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80',
    category: 'Tech',
    authorName: 'Marcus Vance',
    authorRole: 'Energy & Technology Reporter',
    authorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80',
    publishedAt: 'Yesterday',
    readTime: '4 min read',
  },
  {
    slug: 'trade-routes-autonomous-freight-fleet',
    title: 'Trade Routes Adapt to New Autonomous Freight Fleet Logistics',
    subtitle: 'Automated electric cargo vessels complete their first transatlantic crossing with zero human intervention.',
    description: 'Automated electric cargo vessels complete their first transatlantic crossing.',
    content: [
      'Maritime logistics entered a new era this morning as an automated container carrier docked at Rotterdam after a flawless 3,400-nautical-mile autonomous ocean transit.',
      'Satellite AI nav systems optimized heading and wave encounters in real time, achieving an 18% fuel efficiency improvement over conventional navigation.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?w=1200&auto=format&fit=crop&q=80',
    category: 'Trade',
    authorName: 'David Sterling',
    authorRole: 'Global Markets & Economics Editor',
    authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
    publishedAt: '1 hr ago',
    readTime: '3 min read',
  },
  {
    slug: 'agricultural-drones-boost-crop-yields',
    title: 'Agricultural Drones Boost Crop Yields While Halving Fertilizer Use',
    subtitle: 'Computer vision identifies nutrient deficiencies across hectare-scale farmlands in real time.',
    description: 'Computer vision identifies nutrient deficiencies across farmlands.',
    content: [
      'Precision agriculture fleets equipped with multispectral sensors and micro-nozzles are revolutionizing grain harvesting by applying targeted nutrients exclusively to stressed plants.',
      'Farm trials show a 50% drop in chemical runoff into local waterways alongside a 14% improvement in overall grain quality.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1586771107445-d3ca888129ff?w=1200&auto=format&fit=crop&q=80',
    category: 'Farming',
    authorName: 'Claire Bennett',
    authorRole: 'Habitat & Agriculture Correspondent',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    publishedAt: '4 hrs ago',
    readTime: '4 min read',
  },
  {
    slug: 'fusion-energy-prototype-record-duration',
    title: 'Fusion Energy Prototype Sustains Plasma for Record Duration',
    subtitle: 'Tokamak reactor tests achieve steady net power output across continuous run cycles.',
    description: 'Tokamak reactor tests achieve steady net power output across continuous run cycles.',
    content: [
      'Magnetic confinement specialists have maintained 100-million-degree deuterium-tritium plasma for over fifteen continuous minutes in superconducting coils.',
      'The breakthrough proves that advanced active heat-dissipation tiles can withstand thermal fluxes required for commercial fusion power stations.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=1200&auto=format&fit=crop&q=80',
    category: 'Physics',
    authorName: 'Dr. Michael Chen',
    authorRole: 'Senior Science Reporter',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    publishedAt: '7 hrs ago',
    readTime: '5 min read',
  },
  {
    slug: 'remote-archeological-lidar-lost-settlements',
    title: 'Remote Archeological LiDAR Scans Uncover Lost Amazonian Settlements',
    subtitle: 'Dense canopy laser penetration maps hundreds of interconnected ancient plazas and causeways.',
    description: 'Dense canopy laser penetration maps interconnected ancient plazas.',
    content: [
      'High-altitude aircraft carrying pulse LiDAR systems have revealed an expansive network of pre-Columbian garden cities concealed beneath the dense tropical forest canopy.',
      'The settlements feature advanced earthwork mounds, canals, and terraced agricultural systems that supported hundreds of thousands of people over seven centuries.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=1200&auto=format&fit=crop&q=80',
    category: 'History',
    authorName: 'Elena Rostova',
    authorRole: 'Special Features Writer',
    authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
    publishedAt: 'Yesterday',
    readTime: '6 min read',
  },
  {
    slug: 'biotech-synthetic-protein-synthesis-kitchens',
    title: 'Biotech Synthetic Protein Synthesis Enters Commercial Kitchens',
    subtitle: 'Precision fermentation-based dairy and egg alternatives gain regulatory approval worldwide.',
    description: 'Fermentation-based dairy and egg alternatives gain regulatory approval worldwide.',
    content: [
      'Food scientists have scaled microflora fermentation tanks that produce bio-identical whey and casein proteins with a 90% reduction in greenhouse gas emissions compared to livestock farming.',
      'Pastry chefs and food manufacturers praise the ingredient for delivering identical culinary elasticity, foaming, and flavor profiles.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=1200&auto=format&fit=crop&q=80',
    category: 'Food Tech',
    authorName: 'Sarah Jenkins',
    authorRole: 'Chief Climate & Science Correspondent',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    publishedAt: 'Yesterday',
    readTime: '3 min read',
  },
  {
    slug: 'century-of-ai-global-governance',
    title: 'The Century of AI: What Autonomous Systems Mean For Global Governance',
    subtitle: 'A comprehensive investigation into the safeguards, algorithms, and sovereign digital infrastructures being established around the world.',
    description: 'A comprehensive investigation into the safeguards and algorithms shaping governance.',
    content: [
      'As machine intelligence systems integrate into judicial drafting, border logistics, and automated financial settlements, international bodies are grappling with questions of algorithmic accountability and citizen privacy.',
      'Legal scholars are advocating for mandatory algorithmic audits and transparent verifiable training data protocols to prevent systematic bias in public sector deployments.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&auto=format&fit=crop&q=80',
    category: 'Deep Dive',
    authorName: 'Arthur Kingsford',
    authorRole: 'Technology & Policy Columnist',
    authorAvatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&auto=format&fit=crop&q=80',
    publishedAt: '2 hrs ago',
    readTime: '7 min read',
  },
  {
    slug: 'alpine-glaciers-monitoring-satellite-radar',
    title: 'The Alpine Glaciers Monitoring Network Employs Satellite Radar',
    subtitle: 'Real-time hydrological forecasts aid downstream reservoirs and drinking water safety.',
    description: 'Satellite radar provides real-time alpine hydrological forecasts.',
    content: [
      'A network of radar satellites is mapping ice sheet volume changes on an hourly basis, providing downstream cities with crucial advance notice for flood risks and summer water reserve modeling.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&auto=format&fit=crop&q=80',
    category: 'Climate',
    authorName: 'Rachel Thorne',
    authorRole: 'Environmental Policy Analyst',
    authorAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',
    publishedAt: '5 hrs ago',
    readTime: '4 min read',
  },
  {
    slug: 'desalination-geothermal-heat-water-shortages',
    title: 'Desalination Powered by Geothermal Heat Cuts Coastal Water Shortages',
    subtitle: 'Zero-emission plants provide clean potable water to over two million residents in arid coastal provinces.',
    description: 'Zero-emission geothermal plants provide clean potable water.',
    content: [
      'By utilizing deep thermal gradient energy instead of electricity-heavy reverse osmosis, new thermal distillation plants produce fresh water at one-third the conventional operating cost.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop&q=80',
    category: 'Resources',
    authorName: 'Thomas Weber',
    authorRole: 'Energy & Infrastructure Reporter',
    authorAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80',
    publishedAt: '8 hrs ago',
    readTime: '4 min read',
  },
  {
    slug: 'wireless-standards-global-teleoperation',
    title: 'Next-Gen Wireless Standards Target Sub-Millisecond Global Teleoperation',
    subtitle: 'Engineers demo ultra-reliable low latency robotic surgical links over optical fiber spans.',
    description: 'Sub-millisecond robotic teleoperation links tested over fiber spans.',
    content: [
      'Surgeons in London operated with haptic force-feedback on a simulation bench located in Singapore, experiencing imperceptible lag thanks to dedicated edge-routing protocols.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200&auto=format&fit=crop&q=80',
    category: 'Telecom',
    authorName: 'Marcus Vance',
    authorRole: 'Technology Correspondent',
    authorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80',
    publishedAt: 'Yesterday',
    readTime: '5 min read',
  },
  {
    slug: 'quantum-key-distribution-encryption',
    title: 'Quantum Key Distribution Secures Inter-Government Communications',
    subtitle: 'Entanglement-based encryption protocols deploy across optical satellite downlinks.',
    description: 'Quantum encryption secures diplomatic communications against future quantum decryption.',
    content: [
      'Secure quantum channels now link diplomatic headquarters across four continents, ensuring absolute confidentiality based on the immutable laws of photon physics.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1200&auto=format&fit=crop&q=80',
    category: 'Security',
    authorName: 'Elena Rostova',
    authorRole: 'Aerospace & Cyber Security Reporter',
    authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
    publishedAt: 'Yesterday',
    readTime: '5 min read',
  },
  // ----------------------------------------------------
  // 10 NEW DUMMY STORIES FOR WORLD CATEGORY
  // ----------------------------------------------------
  {
    slug: 'un-diplomacy-arctic-shipping-corridor',
    title: 'UN Mediates Landmark Accord on Arctic Maritime Trade Corridors',
    subtitle: 'International delegates establish binding environmental and navigational protocols across polar navigation channels.',
    description: 'International delegates establish binding environmental and navigational protocols across polar navigation channels.',
    content: [
      'Diplomats in Reykjavik have concluded three months of intensive multilateral talks, ratifying a comprehensive treaty governing maritime traffic, ecological containment zones, and emergency rescue infrastructure along emerging northern sea routes.',
      'The accord strictly regulates heavy fuel oil usage while allocating dedicated funding for satellite tracking and zero-emission icebreakers.',
      'Environmental observers lauded the strict wildlife buffer zones incorporated into the treaty framework.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1483181957632-8bda974cbc91?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Polar research vessel navigating newly charted northern sea lanes under international observation.',
    category: 'World',
    authorName: 'Sarah Jenkins',
    authorRole: 'Chief International & Climate Correspondent',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    publishedAt: '3 hrs ago',
    readTime: '4 min read',
    status: 'published',
  },
  {
    slug: 'pacific-island-nations-climate-resilience-fund',
    title: 'Pacific Island Nations Launch $12B Climate Adaptation Consortium',
    subtitle: 'Regional leaders unite to construct ocean defenses, storm-resilient harbors, and desalination infrastructure.',
    description: 'Regional leaders unite to construct ocean defenses, storm-resilient harbors, and desalination infrastructure.',
    content: [
      'A coalition of Pacific island governments today unveiled a $12 billion capital program dedicated to shoreline preservation, mangrove restoration, and floating solar microgrids.',
      'Multilateral development banks have committed blended finance facilities to ensure immediate liquidity for critical coastal defense projects.',
      'Prime ministers emphasized that collective negotiating power has enabled direct technology transfers from global engineering leaders.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Coastal defense installations under development along low-lying Pacific archipelagos.',
    category: 'World',
    authorName: 'Sarah Jenkins',
    authorRole: 'Chief International & Climate Correspondent',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    publishedAt: '5 hrs ago',
    readTime: '5 min read',
    status: 'published',
  },
  {
    slug: 'trans-european-high-speed-rail-expansion',
    title: 'Trans-European High-Speed Rail Network Expands Across 8 Nations',
    subtitle: 'New zero-emission train corridors connect capital cities with continuous 320 km/h high-speed tracks.',
    description: 'New zero-emission train corridors connect capital cities with continuous 320 km/h high-speed tracks.',
    content: [
      'Transport ministries across eight European nations have inaugurated the first interconnected segment of the Trans-European high-speed passenger and freight corridor.',
      'The multi-year initiative aims to replace short-haul regional flights with fully electrified, high-frequency rail services.',
      'Early passenger booking data indicates strong consumer demand for cross-border sleeper trains and direct intercity routes.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'High-speed electric locomotive entering a modern intermodal transport terminal.',
    category: 'World',
    authorName: 'Marcus Vance',
    authorRole: 'Global Markets & Infrastructure Lead',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    publishedAt: '8 hrs ago',
    readTime: '4 min read',
    status: 'published',
  },
  {
    slug: 'latin-america-clean-lithium-accord',
    title: 'South American Nations Form Strategic Framework for Sustainable Lithium Mining',
    subtitle: 'Tri-national pact standardizes direct extraction technologies and local manufacturing mandates.',
    description: 'Tri-national pact standardizes direct extraction technologies and local manufacturing mandates.',
    content: [
      'Miners and state regulators across the Lithium Triangle have signed a historic sustainability pact establishing water-conserving extraction standards and domestic battery manufacturing requirements.',
      'Under the new framework, extraction operations must utilize closed-loop direct lithium extraction methods to safeguard high-altitude salt flat ecosystems.',
      'International battery producers have welcomed the long-term regulatory stability provided by the unified trade standards.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Solar evaporation ponds and sustainable extraction facilities in the high Andean salt flats.',
    category: 'World',
    authorName: 'Sarah Jenkins',
    authorRole: 'Chief International & Climate Correspondent',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    publishedAt: '12 hrs ago',
    readTime: '4 min read',
    status: 'published',
  },
  {
    slug: 'geneva-global-food-security-summit',
    title: 'Global Food Security Summit Delivers Emergency Grain Distribution Reserves',
    subtitle: 'Humanitarian agencies and agriculture ministries establish emergency stockpiles to stabilize wheat markets.',
    description: 'Humanitarian agencies and agriculture ministries establish emergency stockpiles to stabilize wheat markets.',
    content: [
      'World food program delegates and leading agricultural producers gathered in Geneva to formalize a multi-region emergency grain buffer designed to insulate developing markets from climate-induced price shocks.',
      'The reserve incorporates satellite yield prediction models to trigger automatic distribution shipments when regional crops face severe weather threats.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Agricultural delegates inspecting sustainable grain reserves and modern storage silos.',
    category: 'World',
    authorName: 'Sarah Jenkins',
    authorRole: 'Chief International & Climate Correspondent',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    publishedAt: '14 hrs ago',
    readTime: '3 min read',
    status: 'published',
  },
  {
    slug: 'antarctic-scientific-drilling-ice-sheet-study',
    title: 'International Antarctic Drilling Project Uncovers 2-Million-Year Climate Record',
    subtitle: 'Ice core samples reveal unprecedented insights into atmospheric cycles and ancient ice stability.',
    description: 'Ice core samples reveal unprecedented insights into atmospheric cycles and ancient ice stability.',
    content: [
      'Glaciologists operating in deep Antarctica have retrieved ice cores spanning over two million years of Earth history, providing high-resolution atmospheric records that will recalibrate global climate models.',
      'The samples contain intact ancient air bubbles that offer direct measurements of carbon dioxide and methane concentrations during past interglacial periods.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Scientific drilling camp on the Antarctic ice sheet during deep core extraction.',
    category: 'World',
    authorName: 'Elena Rostova',
    authorRole: 'Aerospace & Cyber Security Reporter',
    authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
    publishedAt: '16 hrs ago',
    readTime: '5 min read',
    status: 'published',
  },
  {
    slug: 'african-continental-free-trade-digital-customs',
    title: 'Pan-African Trade Corridor Deploys Unified Digital Customs Clearing System',
    subtitle: 'Electronic freight manifests reduce transit delays by 60% across 22 border crossings.',
    description: 'Electronic freight manifests reduce transit delays by 60% across 22 border crossings.',
    content: [
      'Border trade across major African transport corridors has accelerated following the deployment of a synchronized digital clearing network under the AfCFTA framework.',
      'Logistics operators can now pre-clear agricultural shipments and manufactured goods electronically, eliminating days of administrative bottlenecks at international border stations.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Automated cargo container logistics center handling inter-regional trade shipments.',
    category: 'World',
    authorName: 'Marcus Vance',
    authorRole: 'Global Markets & Infrastructure Lead',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    publishedAt: '18 hrs ago',
    readTime: '4 min read',
    status: 'published',
  },
  {
    slug: 'cross-mediterranean-green-hydrogen-pipeline',
    title: 'North Africa and Southern Europe Inaugurate Cross-Sea Hydrogen Pipeline',
    subtitle: 'Undersea conduit begins transporting solar-generated clean hydrogen directly into European industrial centers.',
    description: 'Undersea conduit begins transporting solar-generated clean hydrogen directly into European industrial centers.',
    content: [
      'Energy ministers from four nations gathered in Rome to open the valve on a multi-billion dollar subsea pipeline carrying green hydrogen produced in Sahara solar mega-parks to heavy industrial hubs in Europe.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Renewable energy infrastructure supplying green hydrogen generation stations.',
    category: 'World',
    authorName: 'Sarah Jenkins',
    authorRole: 'Chief International & Climate Correspondent',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    publishedAt: '20 hrs ago',
    readTime: '4 min read',
    status: 'published',
  },
  {
    slug: 'asean-economic-cooperation-maritime-patrols',
    title: 'ASEAN Finalizes Joint Maritime Search and Ecological Protection Protocol',
    subtitle: 'Naval and coast guard units establish unified command center in Singapore to safeguard sea lanes.',
    description: 'Naval and coast guard units establish unified command center in Singapore to safeguard sea lanes.',
    content: [
      'Southeast Asian maritime authorities have established a synchronized joint patrol structure to combat illegal offshore fishing and coordinate real-time disaster response across the Malacca Straits.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Maritime patrol vessels conducting joint exercises in regional international waters.',
    category: 'World',
    authorName: 'Marcus Vance',
    authorRole: 'Global Markets & Infrastructure Lead',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    publishedAt: '1 day ago',
    readTime: '3 min read',
    status: 'published',
  },
  {
    slug: 'nordic-clean-energy-microgrids-cooperation',
    title: 'Nordic Energy Alliance Connects Autonomous Renewable Power Grids',
    subtitle: 'Cross-border smart grid balancing system prevents power volatility during winter demand peaks.',
    description: 'Cross-border smart grid balancing system prevents power volatility during winter demand peaks.',
    content: [
      'Grid operators across Scandinavia have harmonized their algorithmic power trading systems, allowing wind surpluses in the west to instantly offset hydro storage demands in eastern territories.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1498084393753-b411b2d26b34?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Smart transmission corridors passing through Nordic mountain passes.',
    category: 'World',
    authorName: 'Sarah Jenkins',
    authorRole: 'Chief International & Climate Correspondent',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    publishedAt: '1 day ago',
    readTime: '4 min read',
    status: 'published',
  },

  // ----------------------------------------------------
  // 10 NEW DUMMY STORIES FOR TECHNOLOGY CATEGORY
  // ----------------------------------------------------
  {
    slug: 'silicon-photonics-datacenter-breakthrough',
    title: 'Silicon Photonics Chips Achieve 10x Speedup in Terabit AI Clusters',
    subtitle: 'Laser-driven optical interconnects replace copper traces, slashing power consumption in hyperscale computing.',
    description: 'Laser-driven optical interconnects replace copper traces, slashing power consumption in hyperscale computing.',
    content: [
      'Semiconductor engineers in Silicon Valley have demonstrated commercial-scale silicon photonics chips capable of transmitting petabits of data per second using micro-laser beams.',
      'The optical interconnects operate at room temperature without requiring cryogenic cooling, dramatically lowering thermal waste in generative AI training clusters.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Close-up of optical silicon photonics wafer under electron microscope inspection.',
    category: 'Technology',
    authorName: 'Elena Rostova',
    authorRole: 'Aerospace & Cyber Security Reporter',
    authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
    publishedAt: '1 hr ago',
    readTime: '4 min read',
    status: 'published',
  },
  {
    slug: 'next-gen-solid-state-battery-breakthrough',
    title: 'Next-Gen Solid-State Battery Powers Commercial EV Prototype Past 800 Miles',
    subtitle: 'Ceramic electrolyte cells deliver 500 Wh/kg energy density with 10-minute ultra-fast charging.',
    description: 'Ceramic electrolyte cells deliver 500 Wh/kg energy density with 10-minute ultra-fast charging.',
    content: [
      'Automotive research labs in Munich have completed closed-track endurance testing of an electric vehicle powered entirely by solid-state ceramic battery packs.',
      'The prototype completed an 820-mile continuous run on a single charge and demonstrated zero capacity degradation across 1,000 extreme fast-charging cycles.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1558441719-8b489c63c467?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Solid-state battery cells being assembled on an automated precision manufacturing line.',
    category: 'Technology',
    authorName: 'Marcus Vance',
    authorRole: 'Global Markets & Infrastructure Lead',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    publishedAt: '2 hrs ago',
    readTime: '5 min read',
    status: 'published',
  },
  {
    slug: 'autonomous-deep-space-probe-navigation-ai',
    title: 'Deep Space Exploration Probe Uses Autonomous AI for Real-Time Asteroid Mapping',
    subtitle: 'Onboard neural network makes split-second trajectory corrections during deep solar system flyby.',
    description: 'Onboard neural network makes split-second trajectory corrections during deep solar system flyby.',
    content: [
      'An international deep-space mission has successfully executed the first fully autonomous asteroid flyby, utilizing radiation-hardened neural processors to calculate orbital deviations without ground control lag.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Space exploration spacecraft conducting orbital optical surveys in deep space.',
    category: 'Technology',
    authorName: 'Elena Rostova',
    authorRole: 'Aerospace & Cyber Security Reporter',
    authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
    publishedAt: '4 hrs ago',
    readTime: '5 min read',
    status: 'published',
  },
  {
    slug: 'neuromorphic-chip-edge-computing-milestone',
    title: 'Neuromorphic Processor Delivers Ultra-Low Power Neural Network Computing',
    subtitle: 'Brain-inspired spiking circuits run advanced computer vision models on milliwatt power budgets.',
    description: 'Brain-inspired spiking circuits run advanced computer vision models on milliwatt power budgets.',
    content: [
      'Computer scientists in Zurich have unveiled a 128-core neuromorphic microchip that mimics biological synapse firings, enabling real-time edge AI processing on wearable medical sensors and robotics.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Neuromorphic processor architecture diagram showing bio-inspired synaptic connections.',
    category: 'Technology',
    authorName: 'Elena Rostova',
    authorRole: 'Aerospace & Cyber Security Reporter',
    authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
    publishedAt: '6 hrs ago',
    readTime: '4 min read',
    status: 'published',
  },
  {
    slug: 'quantum-dot-solar-cells-efficiency-record',
    title: 'Perovskite-Quantum Dot Solar Panels Surpass 36% Lab Efficiency Benchmark',
    subtitle: 'Tandem photovoltaic architectures capture broad spectrum sunlight for next-generation solar arrays.',
    description: 'Tandem photovoltaic architectures capture broad spectrum sunlight for next-generation solar arrays.',
    content: [
      'Materials scientists have achieved a certified 36.2% light-to-electricity conversion efficiency using stacked perovskite and quantum dot semiconductor layers on flexible polymer substrates.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'High-efficiency tandem photovoltaic panels installed at an experimental test farm.',
    category: 'Technology',
    authorName: 'Marcus Vance',
    authorRole: 'Global Markets & Infrastructure Lead',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    publishedAt: '9 hrs ago',
    readTime: '4 min read',
    status: 'published',
  },
  {
    slug: 'distributed-satellite-broadband-constellation',
    title: 'Next-Generation LEO Satellite Constellation Launches Direct-to-Cell Connectivity',
    subtitle: 'Phased-array orbiters eliminate terrestrial dead zones for unmodified smartphones worldwide.',
    description: 'Phased-array orbiters eliminate terrestrial dead zones for unmodified smartphones worldwide.',
    content: [
      'Telecom operators in partnership with aerospace launch providers have activated direct space-to-cellular beamforming networks, providing voice and gigabit data to remote and maritime locations.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Orbital satellite constellation providing seamless global broadband coverage.',
    category: 'Technology',
    authorName: 'Elena Rostova',
    authorRole: 'Aerospace & Cyber Security Reporter',
    authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
    publishedAt: '11 hrs ago',
    readTime: '3 min read',
    status: 'published',
  },
  {
    slug: 'open-source-robotics-general-intelligence-model',
    title: 'Robotics Researchers Unveil Multi-Modal Foundation Model for Autonomous Dexterity',
    subtitle: 'Humanoid robots learn fine-motor assembly skills through unified spatial-temporal vision models.',
    description: 'Humanoid robots learn fine-motor assembly skills through unified spatial-temporal vision models.',
    content: [
      'An open-source AI consortium has released a revolutionary physical intelligence foundation model that enables humanoid robotic hands to manipulate delicate electronics and industrial tools with sub-millimeter precision.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Bionic robotic manipulator executing fine tactile precision assembly tasks.',
    category: 'Technology',
    authorName: 'Marcus Vance',
    authorRole: 'Global Markets & Infrastructure Lead',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    publishedAt: '13 hrs ago',
    readTime: '4 min read',
    status: 'published',
  },
  {
    slug: 'subsea-fiber-optic-cables-terabit-upgrade',
    title: 'Transoceanic Fiber Infrastructure Upgrades to 400 Terabits Per Second Bandwidth',
    subtitle: 'Hollow-core optical cables and space-division multiplexing boost cross-Atlantic backbone capacity.',
    description: 'Hollow-core optical cables and space-division multiplexing boost cross-Atlantic backbone capacity.',
    content: [
      'Subsea telecommunications consortiums have powered on the world\'s highest capacity transoceanic optical fiber cable, linking North American and European data networks with 400 Tbps throughput.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Subsea cable termination facility and high-speed optical repeater equipment.',
    category: 'Technology',
    authorName: 'Elena Rostova',
    authorRole: 'Aerospace & Cyber Security Reporter',
    authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
    publishedAt: '15 hrs ago',
    readTime: '4 min read',
    status: 'published',
  },
  {
    slug: 'synthetic-biology-carbon-capture-enzymes',
    title: 'Bioengineered Enzymes Transform Atmospheric Carbon into Industrial Polymers',
    subtitle: 'Continuous bioreactor systems convert industrial exhaust directly into biodegradable packaging materials.',
    description: 'Continuous bioreactor systems convert industrial exhaust directly into biodegradable packaging materials.',
    content: [
      'Biotechnology researchers in Kyoto have engineered an artificial bacterial enzyme that captures carbon dioxide from flue gases at room temperature, turning emissions into high-grade biodegradable polymers.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Bioreactor laboratory testing engineered carbon-sequestering microbial cultures.',
    category: 'Technology',
    authorName: 'Sarah Jenkins',
    authorRole: 'Chief International & Climate Correspondent',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    publishedAt: '17 hrs ago',
    readTime: '5 min read',
    status: 'published',
  },
  {
    slug: 'fusion-reactor-superconducting-magnet-test',
    title: 'Fusion Energy Consortium Successfully Tests High-Temperature Superconducting Magnets',
    subtitle: '20-tesla magnetic field confinement breakthrough paves way for compact commercial fusion power plants.',
    description: '20-tesla magnetic field confinement breakthrough paves way for compact commercial fusion power plants.',
    content: [
      'Nuclear physicists in Oxford have generated a record-breaking 20-tesla magnetic field using rare-earth barium copper oxide superconducting tapes, achieving the plasma confinement threshold required for net energy gain in compact tokamak reactors.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Tokamak fusion reactor core with high-temperature superconducting magnetic coils.',
    category: 'Technology',
    authorName: 'Elena Rostova',
    authorRole: 'Aerospace & Cyber Security Reporter',
    authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
    publishedAt: '19 hrs ago',
    readTime: '5 min read',
    status: 'published',
  }
];

export function getArticleBySlug(slug: string): Article | undefined {
  const normalized = slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  return ARTICLES_DATA.find((a) => a.slug === slug || a.slug === normalized) ||
         ARTICLES_DATA.find((a) => a.title.toLowerCase().includes(slug.toLowerCase().slice(0, 15))) ||
         ARTICLES_DATA[0];
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Helper to convert an Article object into a Puck Data structure with BlogPageLayout block
 */
export function buildPuckDataFromArticle(
  article: Article,
  topStories?: Article[]
) {
  // Determine dynamic paragraphs
  const dynamicParagraphs = Array.isArray(article.paragraphs) && article.paragraphs.length > 0
    ? article.paragraphs
    : Array.isArray(article.content) && article.content.length > 0
    ? article.content.map((text) => ({ text }))
    : [{ text: article.description || '' }];

  // Determine dynamic inline images
  const dynamicInlineImages = Array.isArray(article.inlineImages) && article.inlineImages.length > 0
    ? article.inlineImages
    : [];

  // Determine dynamic sidebar stories
  const fallbackSlugs = [
    ARTICLES_DATA[1]?.slug || 'deep-sea-expedition-coral-ecosystem',
    ARTICLES_DATA[2]?.slug || 'space-telescope-captures-distant-galaxy-cluster',
    ARTICLES_DATA[3]?.slug || 'financial-markets-stabilize-central-bank-decision',
    ARTICLES_DATA[4]?.slug || 'renewable-battery-chemistry-lowers-production-costs',
    ARTICLES_DATA[15]?.slug || 'century-of-ai-global-governance',
  ];

  const resolvedTopStories = Array.isArray(topStories) && topStories.length > 0
    ? topStories.filter((s) => s.slug !== article.slug && s.status !== 'draft')
    : [];

  const sidebarStory1 = article.sidebarStory1 || resolvedTopStories[0]?.slug || fallbackSlugs[0];
  const sidebarStory2 = article.sidebarStory2 || resolvedTopStories[1]?.slug || fallbackSlugs[1];
  const sidebarStory3 = article.sidebarStory3 || resolvedTopStories[2]?.slug || fallbackSlugs[2];
  const sidebarStory4 = article.sidebarStory4 || resolvedTopStories[3]?.slug || fallbackSlugs[3];
  const sidebarStory5 = article.sidebarStory5 || resolvedTopStories[4]?.slug || fallbackSlugs[4];

  return {
    content: [
      {
        type: 'NavbarCard',
        props: {
          id: `blog-nav-${article.slug}`,
          brandName: 'MyNews',
          tagline: 'Global Digital Edition • Live Updates 24/7',
          breakingTicker: 'BREAKING: International delegates conclude clean energy accords in Geneva',
          navItem1: 'Home',
          navItem2: 'World',
          navItem3: 'Business',
          navItem4: 'Science',
          navItem5: 'Technology',
          navItem6: 'Special Reports',
          actionButtonText: 'Subscribe',
          actionButtonHref: '#subscribe',
        },
      },
      {
        type: 'BlogPageLayout',
        props: {
          id: `blog-${article.slug}`,
          category: article.category || 'News',
          title: article.title,
          authorName: article.authorName || 'Staff Reporter',
          authorRole: article.authorRole || 'Editorial Desk',
          authorAvatar: article.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
          publishedAt: article.publishedAt,
          updatedAt: article.updatedAt || 'Recently',
          readTime: article.readTime,
          imageUrl: article.imageUrl,
          imageCaption: article.imageCaption || `Featured visual coverage for ${article.title}`,
          paragraphs: dynamicParagraphs,
          inlineImages: dynamicInlineImages,
          bodyContent1: dynamicParagraphs[0]?.text || '',
          bodyContent2: dynamicParagraphs[1]?.text || '',
          bodyContent3: dynamicParagraphs[2]?.text || '',
          sidebarStory1,
          sidebarStory2,
          sidebarStory3,
          sidebarStory4,
          sidebarStory5,
        },
      },
      {
        type: 'BlogRecommendationsCard',
        props: {
          id: `blog-recs-${article.slug}`,
          heading: 'More From MyNews',
          subheading: 'Explore in-depth analysis, world events, and special investigations',
          story1: resolvedTopStories[0]?.slug || fallbackSlugs[0],
          story2: resolvedTopStories[1]?.slug || fallbackSlugs[1],
          story3: resolvedTopStories[2]?.slug || fallbackSlugs[2],
          story4: resolvedTopStories[3]?.slug || fallbackSlugs[3],
          story5: resolvedTopStories[4]?.slug || fallbackSlugs[4],
          story6: resolvedTopStories[5]?.slug || ARTICLES_DATA[5]?.slug,
          story7: resolvedTopStories[6]?.slug || ARTICLES_DATA[6]?.slug,
          story8: resolvedTopStories[7]?.slug || ARTICLES_DATA[7]?.slug,
          story9: resolvedTopStories[8]?.slug || ARTICLES_DATA[8]?.slug,
          story10: resolvedTopStories[9]?.slug || ARTICLES_DATA[9]?.slug,
        },
      },
      {
        type: 'FooterCard',
        props: {
          id: `blog-footer-${article.slug}`,
          brandName: 'MyNews Editorial Network',
          description: 'Delivering verified, comprehensive global journalism, breaking news investigations, and multimedia storytelling.',
          newsletterTitle: 'The Daily Briefing',
          newsletterSubtitle: 'Get verified breaking headlines delivered directly to your inbox every morning.',
          copyrightText: '© 2026 MyNews Media Group. All editorial rights reserved.',
          col1Title: 'Categories',
          col1Link1: 'World & Diplomacy',
          col1Link2: 'Science & Deep Space',
          col1Link3: 'Energy & Climate',
          col2Title: 'About & Information',
          col2Link1: 'About MyNews',
          col2Link2: 'Editorial Integrity',
          col2Link3: 'Contact Newsroom',
        },
      },
    ],
    root: {
      props: {
        title: article.title,
      },
    },
  };
}

/**
 * Returns canonical news story URL in /[section]/[slug] format
 * e.g. /world/global-climate-summit-clean-energy-pact
 */
export function getArticleHref(story: { category?: string; slug: string }): string {
  const section = (story.category || 'news')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'news';
  return `/${section}/${story.slug}`;
}

