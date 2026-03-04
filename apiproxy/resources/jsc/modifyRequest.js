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
        var userType = context.getVariable('apigee.userType');
        context.setVariable('userType1', userType); // Keep only this one
        switch(userType) {
            case 'CL':
                data_source_id = 'tgs-cl_1715778869021';
                break;
            case 'GOV':
                data_source_id = 'tsg-poc_1715117955222';
                break;
            case 'PUB':
                data_source_id = 'tsg-dos_1713282968801';
                break;
            case 'SIA':
                data_source_id = 'tsg-sia_1715784789272';
                break;
            default:
                context.setVariable("log.message", "Default DS selected");
                data_source_id = 'tsg-dos_1713282968801';
        }
       
        context.setVariable('data_source_id', data_source_id);

        // Input validation for requestedPage and pageSize
        var vRequestedPage = parseInt(context.getVariable('apigee.requestedPage'), 10) ;
        var vPageSize = parseInt(context.getVariable('apigee.pageSize'), 10) || 10; // Default to 10

        if (vRequestedPage <= 0 || vPageSize <= 0) {
                    context.setVariable("offset", 0);
                    context.setVariable('apigee.requestedPage',1)
        }
        else {
        // Calculate the offset based on the formula
            var vOffset = (vRequestedPage - 1) * vPageSize;

            // Set the offset in a context variable for later use
            context.setVariable("offset", vOffset);
            jsonRequest.offset = vOffset;
        }
        // Step 9: Convert back to JSON string
        var modifiedRequestContent = JSON.stringify(jsonRequest);

        // Set the modified request content back to the context variable
        context.setVariable("request.content", modifiedRequestContent);

        // Log the modified request for debugging
        context.setVariable("log.message", "Modified request content: " + modifiedRequestContent); // Use this to log for debugging

        // Get the original query string from Apigee and truncate to 30 chars for cache key
            var query = context.getVariable("apigee.query");

            // Remove spaces and limit to 20 characters
            if (query) {
                query = query.replace(/ /g, "_"); // Replace spaces with underscores
                query = query.substring(0, 30);   // Limit to 20 characters
            }

            // Set the modified query back to a variable
            context.setVariable("modified.query", query);
    } else {
        // Log a warning if request content is empty
        context.setVariable("log.message", "Request content is empty or null.");
    }
} catch (error) {
    // Handle parsing errors or any other errors
    context.setVariable("log.message", "An error occurred: " + error.message);
}
