<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CategoryRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $userId = User::firstOrFail();

        return [
            'name'=>[
                'required',
                'string',
                'max:50',
                Rule::unique('categories', 'name')
                    ->where('user_id', $userId)
                    ->ignore($this->route('category')),
            ],
        ];
    }
}
