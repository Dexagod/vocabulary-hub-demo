# DeployEMDS Traffic Counting Demonstrator

## Step 1: Setting up the Hamburg pipeline
The first step is setting up the pipeline that converts the Hamburg SensorThings API into a Linked Data Event Stream.
This is a preliminary step, as we work with the assumption that datasets are published as LDES'es for the vocabulary hub.
 
For this, we setup the [hamburg-to-ldes-pipeline](https://github.com/rdf-connect/hamburg-to-ldes-pipeline). 
The information on how to set this up can be found in the [Readme documentation](https://github.com/rdf-connect/hamburg-to-ldes-pipeline).
Once this is running, it will continuously convert the provided SensorThings API Datastream into an LDES (can be done for multiple datastreams as well with small config change, by filtering the datasets view on filter properties, the default is only 1 stream).

## Step 2: Setting up the vocabulary hub
This step sets up the vocabulary hub Web interface.

```
git clone git@github.com:Dexagod/vocabulary-hub-demo.git ;
cd vocabulary-hub-demo ;
npm install ;
npm run dev ;
```

This will run the vocabulary Hub interface on `localhost:5173`.
This vocabulary Hub reads both a DCAT-AP feed and a Pipeline feed. 
It shows for each shape which datasets are published in that shape, and which pipelines are available in the pipeline feed that allow other datasets to be mapped to that shape. 

Scrolling down, you will find the oslo Verkeersmetingen shape can take the Bruges dataset directly, and the Hamburg dataset through a pipeline conversion.

Here, clicking on "export pipeline", will download a docker composer file. This docker compose file will setup both the direct Bruges pipeline, as well as the stapi-to-oslo conversion pipeline for the Hamburg dataset. 

## Step 3: Running the pipelines
Once the docker compose is downloaded, the next step is to run it locally.

``` 
mv ~/Downloads/docker-compose.yml ~/tmp/ ;
cd ~/tmp/ ;
docker compose up ;
```

With this docker compose project running, the relevant pipelines are setup, as well as an oxigraph instance that is ran locally in which the pipelines output their RDF data. This oxigraph store can be queried on `localhost:7878`.

## Step 4: Running the demo front-end

Once the data has (partially) loaded into the oxigraph store, we can setup the local traffic counting demo.
For this, clone the demo repository, and run it.

```
git clone git@github.com:Dexagod/traffic-counting-demo.git
cd traffic-counting-demo
npm install
npm run dev
```

The demo can be found at `localhost:5174`.
The demo will start loading data immediately, in batches of 3000 observations at a time. This is done in a webworker to not freeze the front-end but can probably get optimized a lot more. This will load all observation data present in the local oxigrapg store, and show it in graph-form on the provided map.

If all is working, it should after loading show observations for multiple sensors in Bruges (these are the straatvinken observations), and 1 sensor that is in hamburg from the mapped datastream.





## notes
1. The use of my own github account is because I was not sure under which org to place the repos. We will look at this in December.
2. The pipeline feed is currently custom with example.org, this will require iteration on how we want to model this (so the vocabulary hub in General).
3. I would like some more sources (ideally 4 or 5 that are not too large so they can load together on the client)
4. The web interface to show results is a bit slow. This is not the focus so I would prefer not to have too large datasets?
5. The ldes-to-graphstore repo should be changed with LDES2SPARQL out of the box, but I had some issues setting it up without a shape and everything, so I made a custom pipeline to make it work for now.
6. The polling of the hamburg fetch client seems to work only intermittently, not sure why. Will need to check later.
7. In the vocabulary Hub, we need to make a decision on using shapes / ontologies / a mixture on both, and how relaxed e.g. a shape match can be to call it a match.
