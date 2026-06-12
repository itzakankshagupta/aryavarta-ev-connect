package com.aryavarta.evconnect.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class OpenChargeMapController {

    @Value("${openchargemap.api.key}")
    private String apiKey;

    @GetMapping("/api/opencharge/stations")
    public ResponseEntity<String> getStations(
            @RequestParam(required = false) Double latitude,
            @RequestParam(required = false) Double longitude
    ) {
        String url;

        if (latitude != null && longitude != null) {
            url = "https://api.openchargemap.io/v3/poi?key=" + apiKey
                    + "&output=json"
                    + "&latitude=" + latitude
                    + "&longitude=" + longitude
                    + "&distance=10"
                    + "&distanceunit=KM"
                    + "&maxresults=50"
                    + "&compact=true"
                    + "&verbose=false";
        } else {
            url = "https://api.openchargemap.io/v3/poi?key=" + apiKey
                    + "&output=json"
                    + "&countrycode=IN"
                    + "&maxresults=500"
                    + "&compact=true"
                    + "&verbose=false";
        }

        RestTemplate restTemplate = new RestTemplate();
        String response = restTemplate.getForObject(url, String.class);
        return ResponseEntity.ok(response);
    }
}