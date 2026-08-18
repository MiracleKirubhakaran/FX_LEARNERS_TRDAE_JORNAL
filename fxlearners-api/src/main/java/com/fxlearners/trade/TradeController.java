package com.fxlearners.trade;

import com.fxlearners.common.response.ApiResponse;
import com.fxlearners.security.SecurityUtils;
import com.fxlearners.trade.dto.TradeRequest;
import com.fxlearners.trade.dto.TradeResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/trades")
@RequiredArgsConstructor
public class TradeController {

    private final TradeService tradeService;

    @GetMapping
    public ApiResponse<List<TradeResponse>> search(
            @RequestParam(required = false) String accountId,
            @RequestParam(required = false) String symbol,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String q) {
        return ApiResponse.ok(tradeService.search(SecurityUtils.currentUserId(), accountId, symbol, from, to, q));
    }

    @GetMapping("/{id}")
    public ApiResponse<TradeResponse> get(@PathVariable String id) {
        return ApiResponse.ok(tradeService.get(SecurityUtils.currentUserId(), id));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TradeResponse>> create(@Valid @RequestBody TradeRequest request) {
        TradeResponse created = tradeService.create(SecurityUtils.currentUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(created, "Trade created"));
    }

    @PutMapping("/{id}")
    public ApiResponse<TradeResponse> update(@PathVariable String id, @Valid @RequestBody TradeRequest request) {
        return ApiResponse.ok(tradeService.update(SecurityUtils.currentUserId(), id, request), "Trade updated");
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable String id) {
        tradeService.delete(SecurityUtils.currentUserId(), id);
        return ApiResponse.ok(null, "Trade deleted");
    }
}
