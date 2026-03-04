try {
    // Step 1: Get the JSON request content
    var requestContent = context.getVariable("request.content");
    context.setVariable("log.message", "Incoming request content: " + requestContent); // Log incoming content for debugging

    // Step 2: Check if requestContent is not empty or null before parsing
    if (requestContent) {
        var jsonRequest = JSON.parse(requestContent);
        context.setVariable("jsonRequest", JSON.stringify(jsonRequest)); // Store the parsed JSON as string for debugging

        // Step 3: Change webSessionId to userPseudoId
        if (jsonRequest.webSessionId !== undefined) {
            jsonRequest.userPseudoId = jsonRequest.webSessionId; // Assign the value to the new key
            delete jsonRequest.webSessionId; // Remove the old key
        } 

        // Step 4: Remove currentPage and requestedPage from the JSON object
        if (jsonRequest.userType !== undefined) {
            delete jsonRequest.userType;
        }
        if (jsonRequest.currentPage !== undefined) {
            context.setVariable('currentPage', jsonRequest.currentPage);
            delete jsonRequest.currentPage;
        }
        if (jsonRequest.requestedPage !== undefined) {
            context.setVariable('requestedPage', jsonRequest.requestedPage);
            delete jsonRequest.requestedPage;
        }
        // Step 8: Determine data_source_id based on userType
        var data_source_id = "";
        if (jsonRequest.userType === 'CL') {
            data_source_id = 'tgs-cl_1715778869021';
        } else if (jsonRequest.userType === 'GOV') {
            data_source_id = 'tsg-poc_1715117955222';
        } else if (jsonRequest.userType === 'PUB') {
            data_source_id = 'tsg-dos_1713282968801';
        } else if (jsonRequest.userType === 'SIA') {
            data_source_id = 'tsg-sia_1715784789272';
        } else {
            // Default case if userType is empty or undefined
            context.setVariable("log.message", "default DS selected");
            data_source_id = 'tsg-dos_1713282968801';
        }

        context.setVariable('data_source_id', data_source_id);

        // Step 5: Check forward or backward pagination
        var currentPage = context.getVariable('apigee.currentPage');
        var requestedPage = context.getVariable('apigee.requestedPage');
        
        if (requestedPage && currentPage) {
            if (requestedPage - currentPage > 1) {
              try{
                context.setVariable('forwardPagination', 'Yes');
                            // Step 6: Make sequential API calls for forward pagination
                var nextPageToken =jsonRequest.pageToken || "";
                          
                context.setVariable("log.message", "before for: " + requestedPage);
                  var allResults = []; // Array to store all results

                var page ;
                for (page = parseInt(currentPage,10) + 1; parseInt(page,10) <= requestedPage; page++) {
                   context.setVariable('page',parseInt(page,10));
                    try{
                      var apiResponse = callApi(nextPageToken, jsonRequest); // Make API call with nextPageToken
                      print('after callapi')
                      if (apiResponse.status === 200) {
                          context.setVariable('apiresponsestatus',apiResponse.status);
                          var apiResponseJson = JSON.parse(apiResponse.responseText);
                          allResults = allResults.concat(apiResponseJson.results); // Assuming results is the key with data
                          nextPageToken = apiResponseJson.nextPageToken; // Get nextPageToken for the next call
                      } else {
                          throw new Error("API call failed with status: " + apiResponse.status);
                      }

                      // Break if there's no more pages to fetch
                      if (!nextPageToken) {
                          break;
                      }
                    }catch (error) {
                  // Handle parsing errors or any other errors
                        context.setVariable("log.message", "An error api call: " + error.message);
                    }
                }
              } catch (error) {
                  // Handle parsing errors or any other errors
                  context.setVariable("log.message", "An error occurred inside forward pagination: " + error.message);
              }
                // Step 7: Store the combined results in context variable
                context.setVariable('allResults', JSON.stringify(allResults));
            } 
            else if (requestedPage - currentPage < 0) {
                context.setVariable('backwardPagination', "Yes");
            }
        }

       
        // Step 9: Convert back to JSON string
        var modifiedRequestContent = JSON.stringify(jsonRequest);

        // Set the modified request content back to the context variable
        context.setVariable("request.content", modifiedRequestContent);

        // Log the modified request for debugging
        context.setVariable("log.message", "Modified request content: " + modifiedRequestContent); // Use this to log for debugging
    } else {
        // Log a warning if request content is empty
        context.setVariable("log.message", "Request content is empty or null.");
    }

} catch (error) {
    // Handle parsing errors or any other errors
    context.setVariable("log.message", "An error occurred: " + error.message);
}

// Function to call the API
function callApi(nextPageToken, jsonRequest) {
    // Log the incoming parameters for debugging
    context.setVariable("jsonRequest1", JSON.stringify(jsonRequest));
    context.setVariable("nextPageToken1", nextPageToken);
    
    var url = "https://34.49.151.13.nip.io/api/search-rp-auth1"; // Replace with your API endpoint

    // Create the request payload using actual values from jsonRequest
    var requestPayload = {
        "query": jsonRequest.query || "Default query", // Use a default query if not provided
        "pageSize": jsonRequest.pageSize || 10, // Use a default page size if not provided
        "offset": "0", // Static value; adjust if needed
        "pageToken": nextPageToken || "", // Use the actual nextPageToken
        "userPseudoId": jsonRequest.userPseudoId || "", // Ensure userPseudoId is passed from jsonRequest
        "queryExpansionSpec": {
            "condition": "AUTO"
        },
        "spellCorrectionSpec": {
            "mode": "AUTO"
        },
        "contentSearchSpec": {
            "summarySpec": {
                "summaryResultCount": 5,
                "modelSpec": {
                    "version": "gemini-1.0-pro-001/answer_gen/v1"
                },
                "ignoreAdversarialQuery": true
            },
            "snippetSpec": {
                "returnSnippet": false
            },
            "extractiveContentSpec": {
                "maxExtractiveAnswerCount": 2
            }
        }
    };

    // Log the constructed request payload for debugging
    context.setVariable('requestPayload1', JSON.stringify(requestPayload));
        context.setVariable('url1', JSON.stringify(url));
    // Make the API call
    try{
    // var response = httpClient.post(url, {
    //"headers": {
    //         "Content-Type": "application/json"
    //     },
    //     "body": JSON.stringify(requestPayload)
    // });
        var headers=  {
            "Content-Type": "application/json"
        };
        var myRequest = new Request(url,"POST",headers, requestPayload);
        context.setVariable('myRequest1', myRequest);
        var  response= httpClient.get(myRequest);
        context.setVariable('response1', JSON.stringify(response));
        return response;
    }catch (error) {
    // Handle parsing errors or any other errors
    context.setVariable("log.message", "An error occurred: " + error.message);
}

}
