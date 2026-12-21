# LunaCsUil.Api.TagApi

All URIs are relative to *https://api.lunaghs.dev*

| Method | HTTP request | Description |
|--------|--------------|-------------|
| [**GetAllTags**](TagApi.md#getalltags) | **GET** /api/tags | Returns every problem tag |

<a id="getalltags"></a>
# **GetAllTags**
> List&lt;TagWithCount&gt; GetAllTags ()

Returns every problem tag

Lists the tags problems can have, with how many published problems carry each. Use a tag's `slug` in the `tag` filter of the problem lists.

### Example
```csharp
using System.Collections.Generic;
using System.Diagnostics;
using System.Net.Http;
using LunaCsUil.Api;
using LunaCsUil.Client;
using LunaCsUil.Model;

namespace Example
{
    public class GetAllTagsExample
    {
        public static void Main()
        {
            Configuration config = new Configuration();
            config.BasePath = "https://api.lunaghs.dev";
            // create instances of HttpClient, HttpClientHandler to be reused later with different Api classes
            HttpClient httpClient = new HttpClient();
            HttpClientHandler httpClientHandler = new HttpClientHandler();
            var apiInstance = new TagApi(httpClient, config, httpClientHandler);

            try
            {
                // Returns every problem tag
                List<TagWithCount> result = apiInstance.GetAllTags();
                Debug.WriteLine(result);
            }
            catch (ApiException  e)
            {
                Debug.Print("Exception when calling TagApi.GetAllTags: " + e.Message);
                Debug.Print("Status Code: " + e.ErrorCode);
                Debug.Print(e.StackTrace);
            }
        }
    }
}
```

#### Using the GetAllTagsWithHttpInfo variant
This returns an ApiResponse object which contains the response data, status code and headers.

```csharp
try
{
    // Returns every problem tag
    ApiResponse<List<TagWithCount>> response = apiInstance.GetAllTagsWithHttpInfo();
    Debug.Write("Status Code: " + response.StatusCode);
    Debug.Write("Response Headers: " + response.Headers);
    Debug.Write("Response Body: " + response.Data);
}
catch (ApiException e)
{
    Debug.Print("Exception when calling TagApi.GetAllTagsWithHttpInfo: " + e.Message);
    Debug.Print("Status Code: " + e.ErrorCode);
    Debug.Print(e.StackTrace);
}
```

### Parameters
This endpoint does not need any parameter.
### Return type

[**List&lt;TagWithCount&gt;**](TagWithCount.md)

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Response for status 200 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

