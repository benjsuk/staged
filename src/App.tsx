import { MantineProvider, Stack } from "@mantine/core";
import { useState, useEffect } from "react";
import "./App.css";
import "@mantine/core/styles.css";

function App() {
  const [location, setLocation] = useState<string>("Loading location...");
  const [buses, setBuses] = useState([]);

  function getLoc(): Promise<[string, string]> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported"));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude.toString();
          const long = position.coords.longitude.toString();
          resolve([lat, long]);
        },
        (error) => {
          reject(error);
        }
      );
    });
  }

  function getBuses(lat: string, long: string, rad = 20000) {
    const url = `https://api.stagecoach-technology.net/vehicle-tracking/v1/vehicles?client_version=UKBUS_APP&descriptive_fields=1&lat=${lat}&lng=${long}&radius=${rad}`;
    const targetDepartureTime = new Date().toISOString();
    const body = JSON.stringify({
      NearbyPlaces: {
      Place: [
        {
        Geocode: {
          Grid: { value: "WGS84" },
          Longitude: Number(long),
          Latitude: Number(lat),
        },
        },
      ],
      },
      Restrictions: { SingleEventPerTrip: true },
      Walking: { MaxWalkDistance: 670 },
      Departure: {
      TargetDepartureTime: { value: targetDepartureTime },
      EarliestDepartureLeeway: "PT0M",
      LatestDepartureLeeway: "PT480M",
      },
      ResponseCharacteristics: {
      MaxLaterEvents: { value: 40 },
      StopCoordinates: true,
      GenerateKML: true,
      },
      RequestId: "bus-stop-query-stagecoach",
    });

    fetch("https://api.stagecoachbus.com/tis/v3/stop-event-query", {
      headers: {
      accept: "application/json, text/javascript, */*; q=0.01",
      "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
      "cache-control": "no-cache",
      "content-type": "application/json",
      pragma: "no-cache",
      "sec-ch-ua": '"Chromium";v="141", "Not?A_Brand";v="8"',
      "sec-ch-ua-mobile": "?0",
      "sec-ch-ua-platform": '"macOS"',
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
      "sec-fetch-site": "same-site",
      "x-sc-apikey": "ukbusprodapi_7k8K536tNsPH#!",
      "x-sc-securitymethod": "API",
      Referer: "https://www.stagecoachbus.com/",
      },
      body,
      method: "POST",
    })
      .then((response) => response.json())
      .then((data) => {
        setBuses(data.Events.Event)
        console.log(data.Events.Event)
      });
      return new Promise((resolve) => setTimeout(resolve, 1000));
  }

  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const [lat, long] = await getLoc();
        setLocation(`Latitude: ${lat}, Longitude: ${long}`);
        getBuses(lat, long);
      } catch (error) {
        setLocation(
          `Error: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }
    };

    fetchLocation();
  }, []);

  return (
    <MantineProvider defaultColorScheme="auto">
      <Stack>
        {Array.isArray(buses) &&
          buses.map((service: any, idx: number) => (
            <div key={idx}>
              <div>
                <strong>Bus Number:</strong> {service.Trip.Service.ServiceNumber} {service["ServiceNumber"]}
              </div>
              <div>
                <strong>Description:</strong> {service.Trip.Service.Description}
              </div>
              <div>
                <strong>Destination:</strong> {service.Trip.DestinationBoard}
              </div>
            </div>
          ))}
      </Stack>
    </MantineProvider>
  );
}

export default App;
