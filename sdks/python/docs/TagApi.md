# luna_cs_uil.TagApi

All URIs are relative to *https://api.lunaghs.dev*

Method | HTTP request | Description
------------- | ------------- | -------------
[**get_all_tags**](TagApi.md#get_all_tags) | **GET** /api/tags | Returns every problem tag


# **get_all_tags**
> List[TagWithCount] get_all_tags()

Returns every problem tag

Lists the tags problems can have, with how many published problems carry each. Use a tag's `slug` in the `tag` filter of the problem lists.

### Example


```python
import luna_cs_uil
from luna_cs_uil.models.tag_with_count import TagWithCount
from luna_cs_uil.rest import ApiException
from pprint import pprint

# Defining the host is optional and defaults to https://api.lunaghs.dev
# See configuration.py for a list of all supported configuration parameters.
configuration = luna_cs_uil.Configuration(
    host = "https://api.lunaghs.dev"
)


# Enter a context with an instance of the API client
with luna_cs_uil.ApiClient(configuration) as api_client:
    # Create an instance of the API class
    api_instance = luna_cs_uil.TagApi(api_client)

    try:
        # Returns every problem tag
        api_response = api_instance.get_all_tags()
        print("The response of TagApi->get_all_tags:\n")
        pprint(api_response)
    except Exception as e:
        print("Exception when calling TagApi->get_all_tags: %s\n" % e)
```



### Parameters

This endpoint does not need any parameter.

### Return type

[**List[TagWithCount]**](TagWithCount.md)

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

### HTTP response details

| Status code | Description | Response headers |
|-------------|-------------|------------------|
**200** | Response for status 200 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

