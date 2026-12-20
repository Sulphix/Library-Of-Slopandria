const sources = {
 "sur": [
  "Galin et al. · Review of digital terrain modeling",
  "https://perso.liris.cnrs.fr/eric.galin/Articles/2019-star.pdf"
 ],
 "park": [
  "PCG textbook · Fractals, noise and agents",
  "https://www.pcgbook.com/chapter04.pdf"
 ],
 "red": [
  "Red Blob Games · Maps from noise",
  "https://www.redblobgames.com/maps/terrain-from-noise/"
 ],
 "n": [
  "FastNoise Lite · Noise and fractal options",
  "https://github.com/Auburn/FastNoiseLite/wiki/Documentation"
 ],
 "noise2": [
  "Catlike Coding · Simplex noise",
  "https://catlikecoding.com/unity/tutorials/pseudorandom-noise/simplex-noise/"
 ],
 "maps": [
  "Amit Patel · Polygonal map generation",
  "https://theory.stanford.edu/~amitp/game-programming/polygon-map-generation/"
 ],
 "poly": [
  "Red Blob Games · Elevation from rivers",
  "https://www.redblobgames.com/x/1724-elevation-from-rivers/"
 ],
 "tect": [
  "Cortial et al. · Procedural tectonic planets",
  "https://onlinelibrary.wiley.com/doi/10.1111/cgf.13614"
 ],
 "erosion": [
  "Jákó · Hydraulic and thermal erosion",
  "https://old.cescg.org/CESCG-2011/papers/TUBudapest-Jako-Balazs.pdf"
 ],
 "sea": [
  "Cordonnier et al. · Tectonic uplift and fluvial erosion",
  "https://cs.purdue.edu/homes/bbenes/papers/Cordonier16CGF.pdf"
 ],
 "dune": [
  "Desertscape simulation",
  "https://perso.liris.cnrs.fr/apeytavi/website/publication/hal-02273039/"
 ],
 "hydro": [
  "Esri · Hydrology tools",
  "https://pro.arcgis.com/en/pro-app/3.1/tool-reference/spatial-analyst/an-overview-of-the-hydrology-tools.htm"
 ],
 "sink": [
  "Barnes et al. · Priority-Flood",
  "https://rbarnes.org/sci/2014_barnes_depressions_published.pdf"
 ],
 "river": [
  "USGS · Meanders",
  "https://www.usgs.gov/educational-resources/find-feature-meander"
 ],
 "meander": [
  "Authoring and simulating meandering rivers",
  "https://www.ring-team.org/research-publications/journal-conferences?id=600141&view=pub"
 ],
 "biome": [
  "WorldEngine · Planet generation",
  "https://github.com/Mindwerks/worldengine"
 ],
 "clim": [
  "NOAA · Rain shadow",
  "https://forecast.weather.gov/glossary.php?word=rain+shadow"
 ],
 "terrain": [
  "SideFX · Height field masks",
  "https://www.sidefx.com/docs/houdini/heightfields/masking.html"
 ],
 "terrace": [
  "SideFX · Terracing",
  "https://www.sidefx.com/docs/houdini/heightfields_cop/terracing.html"
 ],
 "proc": [
  "Epic · Procedural generation nodes",
  "https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-content-generation-framework-node-reference-in-unreal-engine"
 ],
 "terra": [
  "Epic · Landscape splines",
  "https://dev.epicgames.com/documentation/en-us/unreal-engine/landscape-splines-in-unreal-engine"
 ],
 "rng": [
  "Catlike Coding · Hashing space",
  "https://catlikecoding.com/unity/tutorials/pseudorandom-noise/hashing-space/"
 ],
 "sampling": [
  "Bridson · Poisson disk sampling",
  "https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf"
 ],
 "veg": [
  "Deussen et al. · Plant ecosystems",
  "https://www.graphics.stanford.edu/papers/ecosys/"
 ],
 "city": [
  "Émilien et al. · Procedural villages",
  "https://perso.liris.cnrs.fr/egalin/Articles/2012-villages.pdf"
 ],
 "roads": [
  "Galin et al. · Procedural roads",
  "https://perso.liris.cnrs.fr/egalin/Articles/2010-roads.pdf"
 ],
 "town": [
  "Chen et al. · Interactive street modeling",
  "https://experts.azregents.edu/en/publications/interactive-procedural-street-modeling-2/"
 ],
 "cty": [
  "Parish and Müller · Procedural cities",
  "https://people.eecs.berkeley.edu/~sequin/CS285/PAPERS/Parish_Muller01.pdf"
 ],
 "dem": [
  "USGS · LiDAR and elevation models",
  "https://www.usgs.gov/faqs/what-difference-between-lidar-data-and-a-digital-elevation-model-dem"
 ],
 "gan2": [
  "USGS · Coastal photogrammetry",
  "https://pubs.usgs.gov/of/2021/1039/ofr20211039.pdf"
 ],
 "ocean": [
  "GEBCO · Bathymetry grids",
  "https://www.gebco.net/data-products/gridded-bathymetry-data"
 ],
 "gis": [
  "QGIS · Raster terrain analysis",
  "https://docs.qgis.org/testing/en/docs/user_manual/processing_algs/qgis/rasterterrainanalysis.html"
 ],
 "gis2": [
  "QGIS · Interpolation",
  "https://docs.qgis.org/latest/en/docs/user_manual/processing_algs/qgis/interpolation.html"
 ],
 "de": [
  "Esri · Kriging",
  "https://pro.arcgis.com/en/pro-app/3.3/tool-reference/3d-analyst/how-kriging-works.htm"
 ],
 "proj": [
  "Esri · Coordinate systems",
  "https://pro.arcgis.com/en/pro-app/3.4/help/mapping/properties/coordinate-systems-and-projections.htm"
 ],
 "carto": [
  "QGIS · Label placement",
  "https://docs.qgis.org/testing/en/docs/user_manual/style_library/label_settings.html"
 ],
 "vox": [
  "GPU Gems · Procedural volumetric terrain",
  "https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-1-generating-complex-procedural-terrains-using-gpu"
 ],
 "vox2": [
  "0 FPS · Greedy voxel meshing",
  "https://0fps.net/2012/06/30/meshing-in-a-minecraft-game/"
 ],
 "sdf": [
  "Voxel Tools · Smooth terrain",
  "https://voxel-tools.readthedocs.io/en/latest/smooth_terrain/"
 ],
 "trans": [
  "Lengyel · Transvoxel",
  "https://transvoxel.org/"
 ],
 "dal": [
  "Ju et al. · Dual contouring",
  "https://www.cs.rice.edu/~jwarren/papers/dualcontour.pdf"
 ],
 "lod": [
  "GPU Gems · Geometry clipmaps",
  "https://developer.nvidia.com/gpugems/gpugems2/part-i-geometric-complexity/chapter-2-terrain-rendering-using-gpu-based-geometry"
 ],
 "clod": [
  "Cesium · Terrain quantization",
  "https://cesium.com/blog/2015/12/18/terrain-quantization/"
 ],
 "stream": [
  "Epic · Hierarchical generation",
  "https://dev.epicgames.com/documentation/en-us/unreal-engine/runtime-hierarchical-generation"
 ],
 "pcgbook": [
  "PCG textbook · Dungeons and levels",
  "https://www.pcgbook.com/chapter03.pdf"
 ],
 "walk": [
  "Survey of procedural dungeon generation",
  "https://ieeexplore.ieee.org/abstract/document/8924832"
 ],
 "cell": [
  "RogueBasin · Random walk",
  "https://roguebasin.com/index.php/Random_Walk_Cave_Generation"
 ],
 "ca": [
  "RogueBasin · Cellular caves",
  "https://www.roguebasin.com/index.php/Cellular_Automata_Method_for_Generating_Random_Cave-Like_Levels"
 ],
 "maze": [
  "Jamis Buck · Maze algorithms",
  "https://www.jamisbuck.org/mazes/"
 ],
 "ma": [
  "Vazgriz · Delaunay dungeon layouts",
  "https://vazgriz.com/119/procedurally-generated-dungeons/"
 ],
 "path": [
  "Red Blob Games · Graph search and A*",
  "https://www.redblobgames.com/pathfinding/a-star/introduction.html"
 ],
 "hex": [
  "Red Blob Games · Hexagonal grids",
  "https://www.redblobgames.com/grids/hexagons/"
 ],
 "tiled": [
  "Tiled · Terrain transitions",
  "https://doc.mapeditor.org/en/stable/manual/terrain/"
 ],
 "wfc": [
  "Gumin · Wave Function Collapse",
  "https://github.com/mxgmn/WaveFunctionCollapse"
 ],
 "metroid": [
  "Dormans and Bakkes · Missions and spaces",
  "https://research-portal.uu.nl/en/publications/generating-missions-and-spaces-for-adaptable-play-experiences/"
 ],
 "wfc2": [
  "PCG textbook · Constraint solving for levels",
  "https://www.pcgbook.com/chapter08.pdf"
 ],
 "search": [
  "PCG textbook · Evaluating generators",
  "https://www.pcgbook.com/chapter12.pdf"
 ],
 "evolve": [
  "PCG textbook · Search-based generation",
  "https://www.pcgbook.com/chapter02.pdf"
 ],
 "balance": [
  "Multiobjective strategy map generation",
  "https://www.um.edu.mt/library/oar/handle/123456789/81279"
 ],
 "mesh": [
  "Godot · Navigation meshes",
  "https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_using_navigationmeshes.html"
 ],
 "synth": [
  "Zhou et al. · Terrain synthesis from elevation models",
  "https://pubmed.ncbi.nlm.nih.gov/17495341/"
 ],
 "gan": [
  "Guérin et al. · Sketch-guided terrain synthesis",
  "https://perso.liris.cnrs.fr/eguerin/new/blog/interactive-example-based-terrain-authoring-with-conditional-generative-adversarial-networks/"
 ],
 "ml": [
  "Summerville et al. · PCG via machine learning",
  "https://arxiv.org/abs/1702.00539"
 ],
 "mlt": [
  "TerraFusion · Terrain geometry and texture",
  "https://arxiv.org/abs/2505.04050"
 ],
 "pcgrl": [
  "PCGRL · Reinforcement learning for generation",
  "https://arxiv.org/abs/2001.09212"
 ],
 "particle": [
  "Hydraulic erosion on a heightmap",
  "https://www.firespark.de/resources/downloads/implementation%20of%20a%20methode%20for%20hydraulic%20erosion.pdf"
 ],
 "climate": [
  "USGS · Stream order",
  "https://www.usgs.gov/media/images/streamorder"
 ],
 "foam": [
  "SideFX · Erosion",
  "https://www.sidefx.com/docs/houdini/heightfields/erosion"
 ],
 "breach": [
  "Whitebox · Breaching depressions",
  "https://jblindsay.github.io/ghrg/Whitebox/Help/BreachDepressions.html"
 ],
 "ice": [
  "National Park Service · Glacial valleys",
  "https://www.nps.gov/articles/ushapedvalleysfjordshangingvalleys.htm"
 ],
 "agent": [
  "Doran and Parberry · Terrain agents",
  "https://ianparberry.com/pubs/terrain.pdf"
 ],
 "planet": [
  "Red Blob Games · Planet generation",
  "https://www.redblobgames.com/x/1843-planet-generation/"
 ],
 "mapelites": [
  "Alvarez et al. · Constrained MAP-Elites",
  "https://arxiv.org/abs/1906.05175"
 ],
 "dlal": [
  "Feature-based terrain generation using diffusion",
  "https://onlinelibrary.wiley.com/doi/full/10.1111/j.1467-8659.2010.01806.x"
 ],
 "fault": [
  "University of Illinois · Faulting",
  "https://courses.physics.illinois.edu/cs418/fa2025/text/faulting.html"
 ]
}

Object.assign(sources,{
  terrainMetrics:['GDAL · TPI, TRI and roughness','https://gdal.org/en/stable/programs/gdaldem.html'],
  localTerrain:['GRASS · Neighborhood statistics','https://grass.osgeo.org/grass-stable/manuals/r.neighbors.html'],
  terrainAngle:['GRASS · Horizon angles','https://grass.osgeo.org/grass-stable/manuals/r.horizon.html'],
  terrainSky:['GRASS · Sky-view visualization','https://grass.osgeo.org/grass-stable/manuals/addons/r.skyview.html'],
  terrainSight:['GRASS · Terrain viewsheds','https://grass.osgeo.org/grass-stable/manuals/r.viewshed.html'],
  mazeBinary:['Jamis Buck · Binary tree maze','https://weblog.jamisbuck.org/2011/2/1/maze-generation-binary-tree-algorithm'],
  mazeSide:['Jamis Buck · Sidewinder maze','https://weblog.jamisbuck.org/2011/2/3/maze-generation-sidewinder-algorithm'],
  mazeDivide:['Jamis Buck · Recursive division','https://weblog.jamisbuck.org/2011/1/12/maze-generation-recursive-division-algorithm']
})
