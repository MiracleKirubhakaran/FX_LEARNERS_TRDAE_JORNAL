package com.fxlearners.account;

import com.fxlearners.account.dto.AccountRequest;
import com.fxlearners.account.dto.AccountResponse;
import com.fxlearners.common.response.ApiResponse;
import com.fxlearners.security.SecurityUtils;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @GetMapping
    public ApiResponse<List<AccountResponse>> list() {
        return ApiResponse.ok(accountService.list(SecurityUtils.currentUserId()));
    }

    @GetMapping("/{id}")
    public ApiResponse<AccountResponse> get(@PathVariable String id) {
        return ApiResponse.ok(accountService.get(SecurityUtils.currentUserId(), id));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<AccountResponse>> create(@Valid @RequestBody AccountRequest request) {
        AccountResponse created = accountService.create(SecurityUtils.currentUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(created, "Account created"));
    }

    @PutMapping("/{id}")
    public ApiResponse<AccountResponse> update(@PathVariable String id, @Valid @RequestBody AccountRequest request) {
        return ApiResponse.ok(accountService.update(SecurityUtils.currentUserId(), id, request), "Account updated");
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable String id) {
        accountService.delete(SecurityUtils.currentUserId(), id);
        return ApiResponse.ok(null, "Account deleted");
    }
}
