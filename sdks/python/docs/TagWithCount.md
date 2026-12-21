# TagWithCount


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**slug** | **str** | Stable identifier, used in the &#x60;tag&#x60; filter, e.g. \&quot;hash-table\&quot; | 
**name** | **str** | Display name, e.g. \&quot;Hash Table\&quot; | 
**problem_count** | **int** | Number of published problems with this tag | 

## Example

```python
from luna_cs_uil.models.tag_with_count import TagWithCount

# TODO update the JSON string below
json = "{}"
# create an instance of TagWithCount from a JSON string
tag_with_count_instance = TagWithCount.from_json(json)
# print the JSON string representation of the object
print(TagWithCount.to_json())

# convert the object into a dict
tag_with_count_dict = tag_with_count_instance.to_dict()
# create an instance of TagWithCount from a dict
tag_with_count_from_dict = TagWithCount.from_dict(tag_with_count_dict)
```
[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)


