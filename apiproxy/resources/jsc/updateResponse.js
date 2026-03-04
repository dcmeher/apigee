// Fetch the original response content
var responseContent = context.getVariable("response.content");
  context.setVariable("log.message", "Incoming response content: " + responseContent); // Log incoming content for debugging
// Parse the JSON response
var jsonResponse = JSON.parse(responseContent);

// Add the pageCounter field
//ar pageCounter = 1; // Set the desired pageCounter value; this can be dynamic based on your logic
jsonResponse.pagePointer = parseInt(context.getVariable('apigee.requestedPage'));
//jsonResponse.pagePointer =1;
 
        context.setVariable('pagePointer', jsonResponse.pagePointer);

// Convert the modified response back to a string
context.setVariable("response.content", JSON.stringify(jsonResponse));
