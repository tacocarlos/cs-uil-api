# TagApi

All URIs are relative to *https://api.lunaghs.dev*

| Method | HTTP request | Description |
|------------- | ------------- | -------------|
| [**getAllTags**](TagApi.md#getAllTags) | **GET** /api/tags | Returns every problem tag |
| [**getAllTagsWithHttpInfo**](TagApi.md#getAllTagsWithHttpInfo) | **GET** /api/tags | Returns every problem tag |



## getAllTags

> List<TagWithCount> getAllTags()

Returns every problem tag

Lists the tags problems can have, with how many published problems carry each. Use a tag&#39;s &#x60;slug&#x60; in the &#x60;tag&#x60; filter of the problem lists.

### Example

```java
// Import classes:
import io.github.tacocarlos.lunacsuil.ApiClient;
import io.github.tacocarlos.lunacsuil.ApiException;
import io.github.tacocarlos.lunacsuil.Configuration;
import io.github.tacocarlos.lunacsuil.models.*;
import io.github.tacocarlos.lunacsuil.api.TagApi;

public class Example {
    public static void main(String[] args) {
        ApiClient defaultClient = Configuration.getDefaultApiClient();
        defaultClient.setBasePath("https://api.lunaghs.dev");

        TagApi apiInstance = new TagApi(defaultClient);
        try {
            List<TagWithCount> result = apiInstance.getAllTags();
            System.out.println(result);
        } catch (ApiException e) {
            System.err.println("Exception when calling TagApi#getAllTags");
            System.err.println("Status code: " + e.getCode());
            System.err.println("Reason: " + e.getResponseBody());
            System.err.println("Response headers: " + e.getResponseHeaders());
            e.printStackTrace();
        }
    }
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

## getAllTagsWithHttpInfo

> ApiResponse<List<TagWithCount>> getAllTagsWithHttpInfo()

Returns every problem tag

Lists the tags problems can have, with how many published problems carry each. Use a tag&#39;s &#x60;slug&#x60; in the &#x60;tag&#x60; filter of the problem lists.

### Example

```java
// Import classes:
import io.github.tacocarlos.lunacsuil.ApiClient;
import io.github.tacocarlos.lunacsuil.ApiException;
import io.github.tacocarlos.lunacsuil.ApiResponse;
import io.github.tacocarlos.lunacsuil.Configuration;
import io.github.tacocarlos.lunacsuil.models.*;
import io.github.tacocarlos.lunacsuil.api.TagApi;

public class Example {
    public static void main(String[] args) {
        ApiClient defaultClient = Configuration.getDefaultApiClient();
        defaultClient.setBasePath("https://api.lunaghs.dev");

        TagApi apiInstance = new TagApi(defaultClient);
        try {
            ApiResponse<List<TagWithCount>> response = apiInstance.getAllTagsWithHttpInfo();
            System.out.println("Status code: " + response.getStatusCode());
            System.out.println("Response headers: " + response.getHeaders());
            System.out.println("Response body: " + response.getData());
        } catch (ApiException e) {
            System.err.println("Exception when calling TagApi#getAllTags");
            System.err.println("Status code: " + e.getCode());
            System.err.println("Response headers: " + e.getResponseHeaders());
            System.err.println("Reason: " + e.getResponseBody());
            e.printStackTrace();
        }
    }
}
```

### Parameters

This endpoint does not need any parameter.

### Return type

ApiResponse<[**List&lt;TagWithCount&gt;**](TagWithCount.md)>


### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json

### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Response for status 200 |  -  |

